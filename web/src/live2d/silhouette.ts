import type { Meshes } from "./core";
import type { coverageMap } from "./hit";
import type { Projection } from "./projection";
import { raster } from "./raster";

export type Rectangle = [number, number, number, number];

/** Merge aligned scan lines without filling the spaces between limbs. */
export function runs(mask: Uint8Array, width: number, height: number) {
  const rectangles: Rectangle[] = [];
  const above: (Rectangle | undefined)[] = new Array(width);
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width;) {
      if (!mask[row + x]) {
        x++;
        continue;
      }
      const left = x;
      while (x < width && mask[row + x]) x++;
      const previous = above[left];
      if (
        previous &&
        previous[1] + previous[3] === y &&
        previous[2] === x - left
      ) {
        previous[3]++;
      } else {
        const rect: Rectangle = [left, y, x - left, 1];
        above[left] = rect;
        rectangles.push(rect);
      }
    }
  }
  return rectangles;
}

export function silhouette(
  mesh: Meshes,
  opaque: ReturnType<typeof coverageMap>[],
) {
  const points = mesh.vertexPositions.map((p) => new Float32Array(p.length));
  let mask = new Uint8Array(0);
  return (
    view: Projection,
    w: number,
    h: number,
    software: ImageData | void,
    padding = 1,
    sweep = false,
  ) => {
    const scale = Math.min(1, 420 / Math.max(w, h));
    const width = Math.ceil(w * scale),
      height = Math.ceil(h * scale);
    if (mask.length !== width * height) mask = new Uint8Array(width * height);
    // Two adjacent poses can be visible while a native bounding shape
    // crosses the compositor. Keep just their union, without filling holes.
    if (sweep) {
      for (let i = 0; i < mask.length; i++) mask[i] >>= 1;
    } else mask.fill(0);
    if (software) {
      const sx = software.width / width,
        sy = software.height / height;
      for (let y = 0; y < height; y++) {
        const from = Math.floor((y + 0.5) * sy) * software.width;
        for (let x = 0; x < width; x++) {
          const pixel = from + Math.floor((x + 0.5) * sx);
          if (software.data[pixel * 4 + 3] > 28) mask[y * width + x] = 2;
        }
      }
    } else {
      for (let i = 0; i < mesh.count; i++) {
        // Clipped parts (irises, mouth) only cover their visible mask source.
        if (mesh.opacities[i] < 0.1 || mesh.masks[i].length) continue;
        const covers = opaque[mesh.textureIndices[i]];
        raster(
          mesh.vertexPositions[i],
          mesh.vertexUvs[i],
          mesh.indices[i],
          points[i],
          view,
          width,
          height,
          (index, u, v) => {
            if (mask[index] !== 2 && covers(u, v)) mask[index] = 2;
          },
        );
      }
    }
    const rectangles = runs(mask, width, height);
    for (const r of rectangles) {
      // Native bounding shapes also clip antialiased edges on X11 and Windows.
      r[0] = (r[0] * w) / width - padding;
      r[1] = (r[1] * h) / height - padding;
      r[2] = (r[2] * w) / width + 2 * padding;
      r[3] = (r[3] * h) / height + 2 * padding;
    }
    return rectangles;
  };
}
