import { computed, ref, shallowRef, onScopeDispose } from "vue";
import * as frame from "@hanafubuki/extension-sdk/frame";
import {
  defaults,
  translate,
  type Word,
  type Appearance,
  type Preferences,
  type Place,
} from "../shared/words";

export type Session = ReturnType<typeof session>;
export function session() {
  const lang = ref(frame.locale() ?? navigator.language);
  const t = (key: Word) => translate(lang.value, key);
  const layout = shallowRef<frame.FrameLayout>();
  const prefs = shallowRef<Preferences>(defaults);
  const initialized = ref(false),
    busy = ref(false);
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const system = ref(media.matches);
  const style = computed<Appearance>((previous) => {
    const { size, expression, follow, doze, paused, reduced } = prefs.value;
    const next = {
      size,
      expression,
      follow,
      doze,
      paused,
      reduced: reduced || system.value,
    };
    if (
      previous &&
      (Object.keys(next) as (keyof Appearance)[]).every(
        (key) => next[key] === previous[key],
      )
    )
      return previous;
    return next;
  });
  const problem = ref<Word>();
  const placement = computed<Place>(() =>
    layout.value?.host === "window"
      ? "floating"
      : layout.value?.host === "management-overlay"
        ? "instanceManagement"
        : "main",
  );
  const apply = (values: Record<string, unknown>) => {
    prefs.value = { ...defaults, ...values };
    initialized.value = true;
  };
  const motion = () => (system.value = media.matches);
  media.addEventListener("change", motion);
  const cleanup = [
    frame.onLocale((locale) => (lang.value = locale)),
    frame.onLayout((box) => (layout.value = box)),
    frame.onLayoutReady((box) => (layout.value = box)),
    frame.onSettings(apply),
  ];
  onScopeDispose(() => {
    media.removeEventListener("change", motion);
    for (const stop of cleanup) stop();
  });
  async function perform(run: () => Promise<unknown>, failure: Word = "error") {
    if (busy.value) return false;
    busy.value = true;
    problem.value = undefined;
    try {
      await run();
      return true;
    } catch {
      problem.value = failure;
      return false;
    } finally {
      busy.value = false;
    }
  }
  const change = (patch: Partial<Preferences>) =>
    perform(
      async () => apply((await frame.patchSettings(patch)).values),
      "saveError",
    );
  const toggle = () => change({ paused: !prefs.value.paused });
  function place(where: Place, leave?: () => Promise<void>) {
    return perform(async () => {
      await leave?.();
      await frame.moveOverlay("pet", where);
    }, "moveError");
  }
  frame.ready();
  void frame
    .getSettings()
    .then(({ values }) => {
      if (!initialized.value) apply(values);
    })
    .catch(() => {
      initialized.value = true;
      problem.value = "saveError";
    });
  return {
    t,
    lang,
    prefs,
    style,
    system,
    initialized,
    busy,
    layout,
    placement,
    problem,
    change,
    toggle,
    place,
    reset: () => place("main", () => frame.resetOverlay("pet")),
    settings: () =>
      perform(() =>
        frame.openSettings("extension:io.github.licyk.desktop-pet:preferences"),
      ),
    close: () => perform(frame.closeWindow),
    drag: (button: "primary" | "middle" = "primary") =>
      perform(() => frame.startWindowDrag(button)),
  };
}
