import type { Meshes } from "./core";

/** Only retain the coverage of a quarter-resolution atlas, never a screen image. */
export function coverageMap(image: HTMLImageElement) {
  const buffer = document.createElement("canvas");
  const w = (buffer.width = Math.ceil(image.naturalWidth / 4)),
    h = (buffer.height = Math.ceil(image.naturalHeight / 4));
  const ctx = buffer.getContext("2d")!;
  ctx.drawImage(image, 0, 0, w, h);
  const pixels = ctx.getImageData(0, 0, w, h).data;
  const alpha = new Uint8Array(w * h);
  for (let i = 0; i < alpha.length; i++) alpha[i] = pixels[i * 4 + 3];
  buffer.width = buffer.height = 0;
  return (u: number, v: number) =>
    alpha[Math.floor((1 - v) * h) * w + Math.floor(u * w)] > 28;
}

export function contains(
  mesh: Meshes,
  i: number,
  x: number,
  y: number,
  opaque: (u: number, v: number) => boolean,
) {
  const p = mesh.vertexPositions[i],
    uv = mesh.vertexUvs[i],
    indices = mesh.indices[i];
  for (let n = 0; n < indices.length; n += 3) {
    const a = 2 * indices[n],
      b = 2 * indices[n + 1],
      c = 2 * indices[n + 2];
    const by = p[b + 1] - p[a + 1],
      cy = p[c + 1] - p[a + 1],
      bx = p[b] - p[a],
      cx = p[c] - p[a];
    const det = bx * cy - by * cx;
    if (!det) continue;
    const dx = x - p[a],
      dy = y - p[a + 1];
    const rb = (cy * dx - cx * dy) / det,
      rc = (bx * dy - by * dx) / det,
      ra = 1 - rb - rc;
    if (ra < 0 || rb < 0 || rc < 0) continue;
    if (
      opaque(
        ra * uv[a] + rb * uv[b] + rc * uv[c],
        ra * uv[a + 1] + rb * uv[b + 1] + rc * uv[c + 1],
      )
    )
      return true;
  }
  return false;
}

export function hitTest(
  mesh: Meshes,
  areas: { Id: string; Name: string }[],
  images: HTMLImageElement[],
) {
  const opaque = images.map(coverageMap);
  const targets = areas
    .map((area) => ({ i: mesh.ids.indexOf(area.Id), name: area.Name }))
    .sort((a, b) => b.i - a.i);
  return (x: number, y: number) => {
    for (const { i, name } of targets) {
      if (
        mesh.opacities[i] > 0.1 &&
        contains(mesh, i, x, y, opaque[mesh.textureIndices[i]])
      )
        return name;
    }
    return null;
  };
}
