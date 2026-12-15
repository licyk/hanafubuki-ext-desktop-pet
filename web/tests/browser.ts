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
  const check = async () => {
    stage.change({ ...defaults, reduced: true });
    stage.resize(1);
    await nextFrame();
    if (problem) throw problem;
    const plane = document.createElement("canvas");
    plane.width = canvas.width;
    plane.height = canvas.height;
    const ctx = plane.getContext("2d")!;
    ctx.drawImage(canvas, 0, 0);
    const { data } = ctx.getImageData(0, 0, plane.width, plane.height);
    let count = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 220) count++;
    const rect = canvas.getBoundingClientRect();
    const targets = new Set<string>();
    for (let y = 0; y < rect.height; y += 5)
      for (let x = 0; x < rect.width; x += 5) {
        const part = stage.point(rect.left + x, rect.top + y);
        if (part) targets.add(part);
      }
    return { pixels: count, corner: data[3], targets: [...targets].sort() };
  };
  try {
    const result = [await check()];
    stage.change(defaults);
    stage.play("Pat");
    await nextFrame();
    if (!software) {
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      const loss = gl?.getExtension("WEBGL_lose_context");
      if (!loss) throw Error("WebGL context loss extension unavailable");
      loss.loseContext();
      await disconnected;
      await nextFrame();
      loss.restoreContext();
      await resumed;
      result.push(await check());
    }
    if (problem) throw problem;
    return result;
  } finally {
    stage.dispose();
    canvas.remove();
  }
}
