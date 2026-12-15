import type { Projection } from "./projection";

/** Project the live vertices once, then sample texture coordinates at
 * pixel centers. Both the software renderer and the input mask use this. */
export function raster(
  source: Float32Array,
  uv: Float32Array,
  triangles: Uint16Array,
  p: Float32Array,
  { matrix: [sx, sy, tx, ty] }: Projection,
  width: number,
  height: number,
  draw: (index: number, u: number, v: number) => void,
) {
  for (let k = 0; k < p.length; k += 2) {
    p[k] = (source[k] * sx + tx + 1) * width * 0.5;
    p[k + 1] = (1 - source[k + 1] * sy - ty) * height * 0.5;
  }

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
    const y0 = Math.max(0, Math.ceil(Math.min(ay, p[b + 1], p[c + 1]) - 0.5)),
      y1 = Math.min(
        height - 1,
        Math.floor(Math.max(ay, p[b + 1], p[c + 1]) - 0.5),
      );
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const index = y * width + x;

        const dx = x + 0.5 - ax,
          dy = y + 0.5 - ay;
        const wb = (cy * dx - cx * dy) / d,
          wc = (bx * dy - by * dx) / d,
          wa = 1 - wb - wc;
        if (wb < 0 || wc < 0 || wa < 0) continue;
        const u = wa * uv[a] + wb * uv[b] + wc * uv[c];
        const v = wa * uv[a + 1] + wb * uv[b + 1] + wc * uv[c + 1];

        draw(index, u, v);
      }
    }
  }
}
