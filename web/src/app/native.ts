import type { ExtensionApi, ExtensionWindowAction } from "@hanafubuki/extension-sdk";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import type { Rectangle } from "../live2d/silhouette";
import type { WindowEdge } from "../live2d/edge";
export interface FloatingWindowState { alwaysOnTop: boolean | null; inputRegion: boolean }
export interface WindowGeometry { edge: WindowEdge | null; capabilities: { snap: boolean } }
const ID = "desktop";
const TOPIC = "hana:desktop-status";
export function currentWindowLabel() {
  try { return getCurrentWindow().label; } catch { return "main"; }
}
export function geometryRequest(api: ExtensionApi, request: Record<string, unknown>) {
  return api.windows.control<WindowGeometry>(ID, { kind: "geometry", request }).then(value => {
    if (!value) throw Error("Window geometry unavailable");
    return value;
  });
}
function subscribeNative(topic: string, handler: () => void) {
  let stopped = false;
  let stop: (() => void) | undefined;
  void listen(topic, handler, { target: currentWindowLabel() }).then(fn => {
    if (stopped) fn(); else stop = fn;
  }).catch(() => {});
  return () => { stopped = true; stop?.(); };
}
export function native(api: ExtensionApi, source: "desktop" | "preferences" | "pet", viewport = () => ({ width: innerWidth, height: innerHeight })) {
  return {
    async getWindowState() {
      const value = await api.windows.getState(ID);
      if (!value) throw Error("Window state unavailable");
      return value;
    },
    async setWindowAlwaysOnTop(value: boolean) {
      const actual = await api.windows.setAlwaysOnTop(ID, value);
      if (!actual) throw Error("Window state unavailable");
      return actual;
    },
    async setWindowInputRegion(rectangles: Rectangle[] | null) {
      // v0.5.0 SDK declares object-shaped rectangles without dimensions,
      // but the released native command decodes InputRegion as viewport
      // dimensions plus four-element arrays. Match the actual wire contract.
      const region = rectangles === null ? null : { ...viewport(), rectangles };
      try {
        await api.windows.control(ID, { kind: "inputRegion", region } as unknown as ExtensionWindowAction);
      } catch (error) {
        api.logger.warn("Native input region failed", String(error));
        throw error;
      }
    },
    setWindowSnap({ enabled, release }: { enabled: boolean; release?: boolean }) {
      return geometryRequest(api, { kind: "snap", options: { enabled }, release });
    },
    onWindowGeometryChanged(handler: (geometry: WindowGeometry) => void) {
      // Existing native windows emit desktop topology and drag completion events.
      // Also watch native movement settling, because 0.5's generic windows may
      // not install the older platform drag-ended hook.
      let stopped = false;
      const read = () => void geometryRequest(api, { kind: "read" })
        .then(value => { if (!stopped) handler(value); }).catch(() => {});
      const drop = () => void geometryRequest(api, { kind: "drop" })
        .then(value => { if (!stopped) handler(value); }).catch(() => {});
      const a = subscribeNative("extension-window-desktop-changed", read);
      const b = subscribeNative("extension-window-drag-ended", drop);
      let stopMove: (() => void) | undefined;
      let settle = 0;
      try {
        void getCurrentWindow().onMoved(() => {
          window.clearTimeout(settle);
          settle = window.setTimeout(drop, 450);
        }).then(fn => { if (stopped) fn(); else stopMove = fn; }).catch(() => {});
      } catch {}
      return () => {
        stopped = true; a(); b(); stopMove?.(); window.clearTimeout(settle);
      };
    },
    onDragEnd(handler: () => void) { return subscribeNative("extension-window-drag-ended", handler); },
    notifyFrames(name: string) { return api.events.emit(TOPIC, { name, source }); },
    onFrameNotice(listener: (name: string, from: string) => void) {
      const sub = api.events.on(TOPIC, (payload, owner) => {
        if (owner !== api.meta.id || !payload || typeof payload !== "object") return;
        const { name, source } = payload as { name?: unknown; source?: unknown };
        if (typeof name === "string" && typeof source === "string") listener(name, source);
      });
      return () => sub.dispose();
    },
  };
}
export type NativeControl = ReturnType<typeof native>;
