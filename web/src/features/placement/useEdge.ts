import { onMounted, onScopeDispose, ref, watch } from "vue";
import type { NativeControl, WindowGeometry } from "../../app/native";
import type { WindowEdge } from "../../live2d/edge";
import type { Session } from "../../app/session";
import type { Word } from "../../shared/words";

type Status = "edge-idle" | "edge-held" | "edge-unsupported" | "edge-failed";
const inspect = "read-edge",
  release = "release-edge";
export function useEdge({
  prefs,
  placement, native,
}: Pick<Session, "prefs" | "placement" | "native">) {
  const edge = ref<WindowEdge | null>(null);
  const warning = ref<Word>();
  let last: Status | undefined;
  let revision = 0;
  const cleanup: (() => void)[] = [];
  function announce(state: Status) {
    last = state;
    void native.notifyFrames(state).catch(() => {});
  }
  function observe(value: WindowGeometry) {
    const supported = value.capabilities.snap;
    warning.value =
      supported || !prefs.value.peek ? undefined : "peekUnsupported";
    edge.value = value.edge;
    const state = !supported
      ? "edge-unsupported"
      : value.edge
        ? "edge-held"
        : "edge-idle";
    if (last !== state) announce(state);
  }
  async function configure(once = false) {
    const epoch = ++revision;
    try {
      const value = await native.setWindowSnap({
        enabled: prefs.value.peek,
        release: once,
      });
      if (revision === epoch) observe(value);
    } catch {
      if (revision !== epoch) return;
      edge.value = null;
      warning.value = "peekFailed";
      announce("edge-failed");
    }
  }
  onMounted(() => {
    if (placement.value !== "floating") return;
    cleanup.push(
      native.onWindowGeometryChanged(observe),
      native.onFrameNotice((name, from) => {
        if (from !== "preferences") return;
        if (name === inspect && last) announce(last);
        if (name === release && edge.value) void configure(true);
      }),
      watch(
        () => prefs.value.peek,
        () => void configure(),
        { immediate: true },
      ),
    );
  });
  onScopeDispose(() => {
    revision++;
    for (const stop of cleanup) stop();
    if (last === "edge-held") announce("edge-idle");
  });
  return { edge, warning, release: () => configure(true) };
}

// Only the floating page has native window authority. Ask that page and
// update the control after it reports the observed state.
export function useEdgeSettings(native: NativeControl) {
  const held = ref(false),
    warning = ref<Word>();
  const stop = native.onFrameNotice((name, from) => {
    if (from !== "desktop") return;
    held.value = name === "edge-held";
    warning.value =
      name === "edge-unsupported"
        ? "peekUnsupported"
        : name === "edge-failed"
          ? "peekFailed"
          : undefined;
  });
  async function ask(name: string) {
    try {
      await native.notifyFrames(name);
    } catch {
      warning.value = "peekFailed";
    }
  }
  onMounted(() => void ask(inspect));
  onScopeDispose(stop);
  return { held, warning, release: () => ask(release) };
}
