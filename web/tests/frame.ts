import type { FloatingWindowState } from "@hanafubuki/extension-sdk/frame";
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
