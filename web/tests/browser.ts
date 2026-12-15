export { desktop, edges } from "./desktop";
import type { Rectangle } from "../src/live2d/silhouette";
import { createStage } from "../src/live2d/stage";
import { textureImages } from "../src/live2d/assets";
import { defaults } from "../src/shared/words";

const nextFrame = () =>
  new Promise<number>((resolve) => requestAnimationFrame(resolve));

export async function exercise(software: boolean) {
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "width: 248px; height: 344px";
  document.body.append(canvas);
  // A canvas bound to 2D cannot also have a WebGL context.
  if (software) canvas.getContext("2d");
  const textures = await textureImages();
  let problem: unknown;
  let lost!: () => void, restored!: () => void;
  const disconnected = new Promise<void>((resolve) => {
    lost = resolve;
  });
  const resumed = new Promise<void>((resolve) => {
    restored = resolve;
  });
  const stage = createStage(canvas, textures, defaults, {
    lost,
    restored,
    failure(error) {
      problem = error;
    },
  });
  let shape: Rectangle[] = [];
  let updates = 0;
  let capture: (() => void) | undefined;
  stage.track((rects) => {
    shape = rects;
    updates++;
    capture?.();
    capture = undefined;
  });
  const check = async (
    size: "small" | "normal" | "large" = "normal",
    dpr = 1,
  ) => {
    const plane = document.createElement("canvas");
    const ctx = plane.getContext("2d")!;
    // Snapshot the same frame while the WebGL drawing buffer is valid.
    const waiting = updates;
    capture = () => {
      plane.width = canvas.width;
      plane.height = canvas.height;
      ctx.drawImage(canvas, 0, 0);
    };
    stage.change({ ...defaults, size, reduced: true });
    stage.resize(dpr);
    while (updates === waiting && !problem) await nextFrame();
    if (problem) throw problem;
    const { data } = ctx.getImageData(0, 0, plane.width, plane.height);
    const mask = new Uint8Array(plane.width * plane.height);
    for (const [left, top, w, h] of shape) {
      const sx = plane.width / 248,
        sy = plane.height / 344;
      const x = Math.max(0, Math.floor(left * sx)),
        end = Math.min(plane.width, Math.ceil((left + w) * sx));
      for (
        let y = Math.max(0, Math.floor(top * sy));
        y < Math.min(plane.height, Math.ceil((top + h) * sy));
        y++
      )
        mask.fill(1, y * plane.width + x, y * plane.width + end);
    }
    let count = 0,
      missing = 0,
      covered = 0;
    for (let i = 0; i < mask.length; i++) {
      if (mask[i]) covered++;
      if (data[i * 4 + 3] > 220) {
        count++;
        if (!mask[i]) missing++;
      }
    }
    if (
      shape.length === 0 ||
      shape.length > 2000 ||
      missing > count * 0.005 ||
      covered > count * 1.32 ||
      mask[0] ||
      mask.at(-1)
    ) {
      throw Error(
        JSON.stringify({
          size,
          dpr,
          rectangles: shape.length,
          count,
          covered,
          missing,
        }),
      );
    }
    const rect = canvas.getBoundingClientRect();
    const targets = new Set<string>();
    for (let y = 0; y < rect.height; y += 5)
      for (let x = 0; x < rect.width; x += 5) {
        const part = stage.point(rect.left + x, rect.top + y);
        if (part) targets.add(part);
      }
    return {
      pixels: count,
      corner: data[3],
      targets: [...targets].sort(),
      rectangles: shape.length,
      missing,
      covered,
    };
  };
  try {
    const result = [await check()];
    await check("small", 1.25);
    await check("large", 2);
    for (const edge of ["left", "right", "top", "bottom"] as const) {
      stage.place(edge);
      for (const size of ["small", "normal", "large"] as const) {
        const pose = await check(
          size,
          size === "small" ? 1.25 : size === "normal" ? 1 : 2,
        );
        if (
          !["Head", "EarL", "EarR", "Hand"].every((part) =>
            pose.targets.includes(part),
          ) ||
          pose.pixels < 6500
        )
          throw Error(JSON.stringify({ edge, size, ...pose }));
      }
    }
    stage.place(null);
    await check();
    const before = updates;
    await nextFrame();
    await nextFrame();
    if (updates !== before) throw Error("still model kept updating its region");
    stage.change(defaults);
    stage.play("Pat");
    await nextFrame();
    if (!software) {
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      const loss = gl?.getExtension("WEBGL_lose_context");
      if (!loss) throw Error("WebGL context loss extension unavailable");
      loss.loseContext();
      await disconnected;
      if (shape.length) throw Error("stale region after GL context loss");
      await nextFrame();
      loss.restoreContext();
      await resumed;
      result.push(await check());
    }
    if (problem) throw problem;
    stage.track();
    const stopped = updates;
    stage.change(defaults);
    await nextFrame();
    if (stopped !== updates) throw Error("disabled region updated");
    return result;
  } finally {
    stage.dispose();
    canvas.remove();
  }
}
