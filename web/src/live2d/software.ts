import { raster } from "./raster";
import type { Model } from "./core";
import type { Projection } from "./projection";

function pixels(image: HTMLImageElement) {
  const atlas = document.createElement("canvas");
  atlas.width = image.naturalWidth / 2;
  atlas.height = image.naturalHeight / 2;
  const ctx = atlas.getContext("2d")!;
  ctx.drawImage(image, 0, 0, atlas.width, atlas.height);
  const page = ctx.getImageData(0, 0, atlas.width, atlas.height);
  atlas.width = atlas.height = 0;
  return page;
}

/** Some Linux WebViews disable WebGL. Rasterize the same deformed triangles at
 * the surface resolution there, with a stencil id per pixel for eye and mouth clips. */
export function software(
  canvas: HTMLCanvasElement,
  model: Model,
  images: HTMLImageElement[],
) {
  const context = canvas.getContext("2d");
  if (!context) throw Error("Canvas 2D");
  const pages = images.map(pixels);
  const mesh = model.drawables;
  const order = model.getRenderOrders();
  const sorted = Array.from({ length: mesh.count }, (_, i) => i).sort(
    (a, b) => order[a] - order[b],
  );
  const clips = new Set(mesh.masks.flatMap((ids) => Array.from(ids)));
  const batches = sorted.map((i) => {
    const page = pages[mesh.textureIndices[i]];
    const uv = mesh.vertexUvs[i].map((v, k) =>
      k % 2 ? (1 - v) * page.height : v * page.width,
    );
    return {
      i,
      page,
      uv,
      points: new Float32Array(uv.length),
      write: clips.has(i) ? i + 1 : 0,
      read: (mesh.masks[i][0] ?? -1) + 1,
    };
  });
  let output: ImageData | undefined;
  let stencil: Uint8Array;
  function render(view: Projection) {
    const width = canvas.width,
      height = canvas.height;
    if (!output || output.width !== width || output.height !== height) {
      output = new ImageData(width, height);
      stencil = new Uint8Array(width * height);
    }
    const dst = output.data;
    dst.fill(0);
    stencil.fill(0);
    for (const { i, page, uv, points: p, write, read } of batches) {
      const opacity = mesh.opacities[i];
      if (opacity <= 0) continue;
      raster(
        mesh.vertexPositions[i],
        uv,
        mesh.indices[i],
        p,
        view,
        width,
        height,
        (index, u, v) => {
          if (read && stencil[index] !== read) return;
          u -= 0.5;
          v -= 0.5;
          const ix = u | 0,
            iy = v | 0,
            fx = u - ix,
            fy = v - iy;
          const from = (iy * page.width + ix) * 4,
            row = from + page.width * 4,
            to = index * 4;
          const data = page.data;
          // Filter in premultiplied space to keep pale hair clean on dark desktops.
          const a0 = data[from + 3] * (1 - fx) * (1 - fy),
            a1 = data[from + 7] * fx * (1 - fy);
          const a2 = data[row + 3] * (1 - fx) * fy,
            a3 = data[row + 7] * fx * fy;
          const alpha = (a0 + a1 + a2 + a3) * opacity;
          if (alpha < 3) return;
          if (write) stencil[index] = write;
          const below = dst[to + 3] * (1 - alpha / 255);
          const coverage = alpha + below;
          for (let ch = 0; ch < 3; ch++) {
            const color =
              (data[from + ch] * a0 +
                data[from + 4 + ch] * a1 +
                data[row + ch] * a2 +
                data[row + 4 + ch] * a3) *
              opacity;
            dst[to + ch] = (color + dst[to + ch] * below) / coverage;
          }
          dst[to + 3] = coverage;
        },
      );
    }
    context!.putImageData(output, 0, 0);
    return output;
  }
  return {
    render,
    dispose() {
      pages.length = 0;
      batches.length = 0;
      output = undefined;
      stencil = new Uint8Array(0);
    },
  };
}
