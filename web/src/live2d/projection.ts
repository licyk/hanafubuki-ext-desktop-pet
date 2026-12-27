import type { WindowEdge } from "@hanafubuki/extension-sdk/frame";
import type { Model } from "./core";
export type Size = "small" | "normal" | "large";
export function projection(
  info: Model["canvasinfo"],
  width: number,
  height: number,
  size: Size,
  edge: WindowEdge | null = null,
) {
  const margin = size === "small" ? 0.72 : size === "large" ? 1.045 : 1;
  const pixelScale =
    Math.min(
      width / (info.CanvasWidth + 48),
      height / (info.CanvasHeight + 124),
    ) * margin;
  const span = pixelScale * info.PixelsPerUnit;
  // Keep the curled fingertips inside the side edge while the cuffs meet it.
  const inset = 27 * pixelScale;
  const cx =
    edge === "left" ? inset : edge === "right" ? width - inset : width / 2;
  const cy =
    edge === "top"
      ? 0
      : edge === "bottom"
        ? height
        : edge
          ? height / 2
          : height - pixelScale * (info.CanvasHeight / 2 + 19);
  return {
    matrix: new Float32Array([
      (2 * span) / width,
      (2 * span) / height,
      (2 * cx) / width - 1,
      1 - (2 * cy) / height,
    ]),
    unproject: (x: number, y: number) =>
      [(x - cx) / span, (cy - y) / span] as const,
  };
}
export type Projection = ReturnType<typeof projection>;
