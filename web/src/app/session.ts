import { computed, ref, shallowRef, onScopeDispose, onMounted } from "vue";
import type { ExtensionApi } from "@hanafubuki/extension-sdk";
import { listen } from "@tauri-apps/api/event";
import { native } from "./native";
import { openDesktop } from "../index";
import { defaults, translate, type Word, type Appearance, type Preferences, type Place } from "../shared/words";

const TOPIC = "hana:prefs";
export type Position = { x: number; y: number };
type Saved = { location?: Place; position?: Position };
export type Session = ReturnType<typeof session>;
export function session(api: ExtensionApi, surface: "main" | "instanceManagement" | "floating" | "preferences") {
  const lang = ref(document.documentElement.lang || navigator.language);
  const t = (key: Word) => translate(lang.value, key);
  const layout = ref({ width: innerWidth, height: innerHeight, dpr: devicePixelRatio });
  const prefs = shallowRef<Preferences>(defaults);
  const location = ref<Place>("main");
  const position = ref<Position>();
  const initialized = ref(false), busy = ref(false);
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const system = ref(media.matches);
  const style = computed<Appearance>((previous) => {
    const { size, expression, follow, doze, paused, reduced } = prefs.value;
    const next = { size, expression, follow, doze, paused, reduced: reduced || system.value };
    return previous && (Object.keys(next) as (keyof Appearance)[]).every(k => next[k] === previous[k]) ? previous : next;
  });
  const problem = ref<Word>();
  const placement = computed<Place>(() => surface === "preferences" ? location.value :
    surface === "floating" ? "floating" : location.value === "instanceManagement" ? "instanceManagement" : surface);
  const controls = native(api, surface === "floating" ? "desktop" : surface === "preferences" ? "preferences" : "pet");
  let disposed = false, revision = 0;
  function apply(values: Record<string, unknown>) {
    if (disposed) return;
    const known = Object.fromEntries(Object.keys(defaults).filter(key => key in values).map(key => [key, values[key]]));
    prefs.value = { ...defaults, ...known };
    const saved = values as Saved;
    location.value = saved.location === "floating" || saved.location === "instanceManagement" ? saved.location : "main";
    position.value = saved.position && Number.isFinite(saved.position.x) && Number.isFinite(saved.position.y) ? saved.position : undefined;
    initialized.value = true;
  }
  async function reload() {
    const epoch = ++revision;
    try {
      const values = await api.settings.get();
      if (epoch === revision) apply(values);
    } catch { if (!disposed) { initialized.value = true; problem.value = "saveError"; } }
  }
  const motion = () => (system.value = media.matches);
  const resize = () => { layout.value = { width: innerWidth, height: innerHeight, dpr: devicePixelRatio }; };
  const observer = new MutationObserver(() => lang.value = document.documentElement.lang || navigator.language);
  let stopNative: (() => void) | undefined;
  const sub = api.events.on(TOPIC, (_, source) => { if (source === api.meta.id) void reload(); });
  onMounted(() => {
    media.addEventListener("change", motion);
    window.addEventListener("resize", resize);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    void listen<string>("extensions://settings-changed", event => {
      if (event.payload === api.meta.id) void reload();
    }).then(stop => { if (disposed) stop(); else stopNative = stop; }).catch(() => {});
    void reload();
  });
  onScopeDispose(() => {
    disposed = true; revision++;
    media.removeEventListener("change", motion); window.removeEventListener("resize", resize);
    observer.disconnect(); sub.dispose(); stopNative?.();
  });
  async function perform(run: () => Promise<unknown>, failure: Word = "error") {
    if (busy.value) return false;
    busy.value = true; problem.value = undefined;
    try { await run(); return true; }
    catch { problem.value = failure; return false; }
    finally { busy.value = false; }
  }
  async function save(patch: Record<string, unknown>) {
    ++revision;
    apply(await api.settings.patch(patch));
    // The host's extension event bus delivers to every WebView (not a local
    // reactive module singleton), so settings and placement stay in sync.
    await api.events.emit(TOPIC).catch(() => {});
  }
  const change = (patch: Partial<Preferences>) => perform(() => save(patch), "saveError");
  const toggle = () => change({ paused: !prefs.value.paused });
  function place(where: Place, leave?: () => Promise<void>, reset = false) {
    return perform(async () => {
      await leave?.();
      if (where === "instanceManagement")
        await api.tauri.invoke("reveal_shell_surface", { kind: "instanceManagement", hint: null });
      const old = location.value;
      if (where === "floating") await openDesktop(api, prefs.value.alwaysOnTop);
      try {
        await save({ location: where, ...(reset ? { position: null } : {}) });
      } catch (error) {
        if (where === "floating" && old !== "floating") await api.windows.close("desktop").catch(() => {});
        throw error;
      }
      if ((old === "floating" || surface === "floating") && where !== "floating")
        await api.windows.close("desktop");
    }, "moveError");
  }
  return {
    api, native: controls, t, lang, prefs, style, system, initialized, busy, layout, placement, location, position, problem, change, toggle, place,
    reset: () => place("main", undefined, true),
    positionAt: (position: Position) => perform(() => save({ position }), "saveError"),
    settings: () => perform(() => api.tauri.invoke("reveal_shell_surface", { kind: "settings", hint: `extension:${api.meta.id}:preferences` })),
    close: () => place("main"),
    drag: (button: "primary" | "middle" = "primary") => perform(() => api.windows.startDrag("desktop", button)),
  };
}
