import type { FloatingWindowState } from "../src/app/native";
import type { Rectangle } from "../src/live2d/silhouette";

export const display: FloatingWindowState = {
  alwaysOnTop: true,
  inputRegion: true,
};
export const regions: (Rectangle[] | null)[] = [];
export const changes: boolean[] = [];
export const reject = { area: false, level: false };
export async function getWindowState() {
  return { ...display };
}
export async function setWindowAlwaysOnTop(value: boolean) {
  changes.push(value);
  if (!reject.level) display.alwaysOnTop = value;
  return getWindowState();
}
export async function setWindowInputRegion(value: Rectangle[] | null) {
  if (value && reject.area) throw Error("shape failed");
  regions.push(value);
}

type Listener = (notice: string, from: string) => void;
export const notices = new Set<Listener>();
export const outputs: string[] = [];
export function onFrameNotice(listener: Listener) {
  notices.add(listener);
  return () => notices.delete(listener);
}
export async function notifyFrames(name: string) {
  outputs.push(name);
}
export const snapSettings: { enabled: boolean; release?: boolean }[] = [];
export const geometry: import("../src/app/native").WindowGeometry = {
  edge: null,
  capabilities: { snap: true },
};
export const reports = new Set<(value: typeof geometry) => void>();
export function onWindowGeometryChanged(
  listener: (value: typeof geometry) => void,
) {
  reports.add(listener);
  return () => reports.delete(listener);
}
export async function setWindowSnap(options: {
  enabled: boolean;
  release?: boolean;
}) {
  snapSettings.push(options);
  return { ...geometry };
}

export function onDragEnd(_handler: () => void) { return () => {}; }