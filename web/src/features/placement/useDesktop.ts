import { computed, onMounted, ref, watch, type Ref } from "vue";
import type { FloatingWindowState } from "../../app/native";
import type { Session } from "../../app/session";
import type { Rectangle } from "../../live2d/silhouette";
import type { Word } from "../../shared/words";
import { windowRegion } from "./windowRegion";

export function useDesktop(
  { placement, prefs, native }: Pick<Session, "placement" | "prefs" | "native">,
  root: Ref<HTMLElement | undefined>,
) {
  const capabilities = ref<FloatingWindowState>();
  const topWarning = ref<Word>(),
    inputWarning = ref<Word>();
  const tracking = ref(false);
  let region: ReturnType<typeof windowRegion> | undefined;
  onMounted(async () => {
    if (placement.value !== "floating") return;
    try {
      capabilities.value = await native.getWindowState();
    } catch {
      topWarning.value = "topFailed";
      inputWarning.value = "inputFailed";
    }
  });
  watch(
    [capabilities, () => prefs.value.alwaysOnTop],
    async ([state, wanted], [initial], cleanup) => {
      if (!state) return;
      if (state.alwaysOnTop === null) {
        topWarning.value = "topUnsupported";
        return;
      }
      if (!initial && state.alwaysOnTop === wanted) return;
      let active = true;
      cleanup(() => {
        active = false;
      });
      try {
        const actual = await native.setWindowAlwaysOnTop(wanted);
        if (active)
          topWarning.value =
            actual.alwaysOnTop === wanted ? undefined : "topFailed";
      } catch {
        if (active) topWarning.value = "topFailed";
      }
    },
  );
  watch(
    [capabilities, () => prefs.value.clickThrough],
    ([state, wanted], _, cleanup) => {
      if (!state) return;
      inputWarning.value = undefined;
      if (!wanted || !root.value) return;
      if (!state.inputRegion) {
        inputWarning.value = "inputUnsupported";
        return;
      }
      function stop() {
        if (!region) return;
        tracking.value = false;
        region.stop();
        region = undefined;
        void native.setWindowInputRegion(null).catch(() => {
          if (!region) inputWarning.value = "inputFailed";
        });
      }
      const current = windowRegion(root.value, (rectangles) => {
        void native.setWindowInputRegion(rectangles).catch(() => {
          if (region !== current) return;
          inputWarning.value = "inputFailed";
          stop();
        });
      });
      region = current;
      tracking.value = true;
      cleanup(stop);
    },
  );
  return {
    tracking,
    warnings: computed(() =>
      [topWarning.value, inputWarning.value].filter((w): w is Word => !!w),
    ),
    outline: (rectangles: Rectangle[]) => region?.update(rectangles),
  };
}
