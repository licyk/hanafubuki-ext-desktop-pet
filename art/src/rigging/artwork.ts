import { Resvg } from "@resvg/resvg-js";
import { PNG } from "pngjs";
import { writePsdBuffer, type Layer } from "ag-psd";
import { MaxRectsPacker } from "maxrects-packer";
import { mkdirSync, writeFileSync } from "node:fs";
import { deformers, mesh, type Art, type Rig, type Tile } from "./mesh";

const width = 1024,
  height = 1536;
export function document(content: string, defs: string) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1536" viewBox="0 0 1024 1536"><defs>' +
    defs +
    '</defs><g stroke-linejoin="round" stroke-linecap="round">' +
    content +
    "</g></svg>"
  );
}
function raster(svg: string) {
  const rendered = new Resvg(svg, {
    font: { loadSystemFonts: false },
  }).render();
  return PNG.sync.read(rendered.asPng());
}
function crop(layer: Art, defs: string) {
  const source = raster(document(layer.svg, defs));
  let l = width,
    t = height,
    r = 0,
    b = 0;
  for (let i = 3; i < source.data.length; i += 4) {
    if (!source.data[i]) continue;
    const x = (i >> 2) % width,
      y = Math.floor((i >> 2) / width);
    l = Math.min(x, l);
    r = Math.max(x, r);
    t = Math.min(y, t);
    b = Math.max(y, b);
  }
  if (l > r) throw Error("Empty mesh " + layer.id);
  if (l < 3 || t < 3 || r >= width - 3 || b >= height - 3)
    throw Error("Canvas clipping " + layer.id);
  const left = l - 2,
    top = t - 2;
  const result = new PNG({ width: r - l + 5, height: b - t + 5 });
  PNG.bitblt(source, result, left, top, result.width, result.height, 0, 0);
  writeFileSync("build/layers/" + layer.id + ".png", PNG.sync.write(result));
  return {
    left,
    top,
    width: result.width,
    height: result.height,
    image: result,
    layer,
    x: 0,
    y: 0,
  };
}
type Piece = ReturnType<typeof crop>;
function pack(pieces: Piece[]) {
  const packer = new MaxRectsPacker<Piece>(2048, 2048, 5, {
    allowRotation: false,
    smart: true,
    pot: true,
    square: false,
    border: 3,
  });
  packer.addArray([...pieces]);
  const tiles = new Map<string, Tile>();
  const pages = packer.bins.map((bin, page) => {
    const png = new PNG({ width: bin.width, height: bin.height, fill: true });
    for (const tile of bin.rects) {
      const { left, top, width, height, x, y, image } = tile;
      PNG.bitblt(image, png, 0, 0, width, height, x, y);
      tiles.set(tile.layer.id, {
        left,
        top,
        width,
        height,
        x,
        y,
        page,
        pw: png.width,
        ph: png.height,
      });
    }
    const name = "texture_" + page + ".png";
    writeFileSync("build/" + name, PNG.sync.write(png));
    return { width: png.width, height: png.height, name };
  });
  return { pages, tiles };
}
function imageData(png: PNG) {
  return {
    width: png.width,
    height: png.height,
    data: new Uint8ClampedArray(png.data),
  };
}
function layeredFile(pieces: Piece[], portrait: PNG) {
  const groups: Layer[] = [];
  for (const tile of pieces) {
    const { layer, left, top, width, height, image } = tile;
    if (groups.at(-1)?.name !== layer.group) {
      groups.push({ name: layer.group, children: [], opened: false });
    }
    groups.at(-1)!.children!.push({
      name: layer.id,
      left,
      top,
      right: left + width,
      bottom: top + height,
      hidden: layer.visible === false,
      imageData: imageData(image),
      clipping: !!layer.mask?.length,
    });
  }
  const output = writePsdBuffer({
    width,
    height,
    children: groups,
    imageData: imageData(portrait),
  });
  writeFileSync("build/Hana.psd", output);
}

export function build(rig: Rig, defs: string) {
  mkdirSync("build/layers", { recursive: true });
  const ids = new Set<string>();
  for (const part of rig.layers) {
    if (ids.has(part.id) || part.mask?.some((id) => !ids.has(id)))
      throw Error("Layer order " + part.id);
    ids.add(part.id);
  }
  const svg = document(
    rig.layers
      .filter((layer) => layer.visible !== false)
      .map((layer) => '<g id="' + layer.id + '">' + layer.svg + "</g>")
      .join("\n"),
    defs,
  );
  writeFileSync("build/Hana.svg", svg);
  const portrait = raster(svg);
  writeFileSync("build/portrait.png", PNG.sync.write(portrait));
  const pieces = rig.layers.map((layer) => crop(layer, defs));
  const { pages, tiles } = pack(pieces);
  layeredFile(pieces, portrait);
  const layers = rig.layers.map((part) => mesh(rig, part, tiles.get(part.id)!));
  const compiled = {
    width,
    height,
    parameters: rig.parameters,
    warps: deformers(rig),
    pages,
    layers,
  };
  writeFileSync("build/rig.json", JSON.stringify(compiled));
  console.log(
    "Drew",
    layers.length,
    "layers and",
    pages.length,
    "texture pages.",
  );
}
