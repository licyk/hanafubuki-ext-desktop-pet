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
  function render({ matrix: [sx, sy, tx, ty] }: Projection) {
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
      const source = mesh.vertexPositions[i];
      for (let k = 0; k < p.length; k += 2) {
        p[k] = (source[k] * sx + tx + 1) * width * 0.5;
        p[k + 1] = (1 - source[k + 1] * sy - ty) * height * 0.5;
      }
      const triangles = mesh.indices[i];
      for (let t = 0; t < triangles.length; t += 3) {
        const a = triangles[t] * 2,
          b = triangles[t + 1] * 2,
          c = triangles[t + 2] * 2;
        const ax = p[a],
          ay = p[a + 1];
        const bx = p[b] - ax,
          by = p[b + 1] - ay,
          cx = p[c] - ax,
          cy = p[c + 1] - ay;
        const d = bx * cy - by * cx;
        if (!d) continue;
        const x0 = Math.max(0, Math.ceil(Math.min(ax, p[b], p[c]) - 0.5)),
          x1 = Math.min(width - 1, Math.floor(Math.max(ax, p[b], p[c]) - 0.5));
        const y0 = Math.max(
            0,
            Math.ceil(Math.min(ay, p[b + 1], p[c + 1]) - 0.5),
          ),
          y1 = Math.min(
            height - 1,
            Math.floor(Math.max(ay, p[b + 1], p[c + 1]) - 0.5),
          );
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const index = y * width + x;
            if (read && stencil[index] !== read) continue;
            const dx = x + 0.5 - ax,
              dy = y + 0.5 - ay;
            const wb = (cy * dx - cx * dy) / d,
              wc = (bx * dy - by * dx) / d,
              wa = 1 - wb - wc;
            if (wb < 0 || wc < 0 || wa < 0) continue;
            const u = wa * uv[a] + wb * uv[b] + wc * uv[c] - 0.5;
            const v = wa * uv[a + 1] + wb * uv[b + 1] + wc * uv[c + 1] - 0.5;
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
            if (alpha < 3) continue;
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
          }
        }
      }
    }
    context!.putImageData(output, 0, 0);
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
