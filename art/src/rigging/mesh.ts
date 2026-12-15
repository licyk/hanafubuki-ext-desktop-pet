/** All authored positions are in canvas pixels. Descendants of a warp store lattice coordinates. */
export type XY = [number, number];
export type Box = [number, number, number, number];
export type Param = {
  id: string;
  name: string;
  min: number;
  default: number;
  max: number;
  keys?: number[];
};
export type Binding = {
  axes: string[];
  at?: (x: number, y: number, ...values: number[]) => XY;
  alpha?: (...values: number[]) => number;
};
export interface Zone extends Binding {
  id: string;
  parent?: string;
  box: Box;
  grid: XY;
}
export interface Art {
  group: string;
  id: string;
  svg: string;
  parent: string;
  mask?: string[];
  binding?: Binding;
  grid?: XY;
  visible?: boolean;
}
export interface Tile {
  left: number;
  top: number;
  width: number;
  height: number;
  x: number;
  y: number;
  page: number;
  pw: number;
  ph: number;
}
export interface Rig {
  parameters: Param[];
  zones: Zone[];
  layers: Art[];
}
export const rotate = (
  x: number,
  y: number,
  cx: number,
  cy: number,
  degrees: number,
): XY => {
  const a = (degrees * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
};

function points([l, t, w, h]: Box, [cols, rows]: XY) {
  const coords: XY[] = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++)
      coords.push([l + (w * i) / cols, t + (h * j) / rows]);
  return coords;
}
function triangles([cols, rows]: XY) {
  const indices: number[] = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const a = j * (cols + 1) + i,
        b = a + cols + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  return indices;
}
function relative(rig: Rig, parent: string | undefined) {
  if (!parent) return (x: number, y: number): XY => [x, y];
  const zone = rig.zones.find((zone) => zone.id === parent);
  if (!zone) throw Error("No warp " + parent);
  const [l, t, w, h] = zone.box;
  return (x: number, y: number): XY => [(x - l) / w, (y - t) / h];
}
function keyforms(
  rig: Rig,
  vertices: XY[],
  parent: string | undefined,
  binding?: Binding,
) {
  const convert = relative(rig, parent);
  const local = vertices.flatMap(([x, y]) => convert(x, y));
  const axes = (binding?.axes ?? []).map((id) => {
    const p = rig.parameters.find((p) => p.id === id);
    if (!p) throw Error("No parameter " + id);
    return { id, keys: p.keys ?? [...new Set([p.min, p.default, p.max])] };
  });
  const count = binding
    ? axes.reduce((product, axis) => product * axis.keys.length, 1)
    : 0;
  const forms = Array.from({ length: count }, (_, index) => {
    let cursor = index;
    const at = axes.map((axis) => {
      const key = cursor % axis.keys.length;
      cursor = Math.floor(cursor / axis.keys.length);
      return key;
    });
    const values = axes.map((axis, i) => axis.keys[at[i]]);
    return {
      at,
      points: vertices.flatMap(([x, y]) => {
        const xy = binding?.at?.(x, y, ...values) ?? [x, y];
        return convert(...xy);
      }),
      alpha: binding?.alpha?.(...values) ?? 1,
    };
  });
  return { local, axes, forms };
}
export function deformers(rig: Rig) {
  return rig.zones.map((zone) => {
    const { axes, forms } = keyforms(
      rig,
      points(zone.box, zone.grid),
      zone.parent,
      zone,
    );
    const [cols, rows] = zone.grid;
    return { id: zone.id, parent: zone.parent, cols, rows, axes, forms };
  });
}
export function mesh(rig: Rig, layer: Art, tile: Tile) {
  const { left, top, width, height, x, y, page, pw, ph } = tile;
  const grid = layer.grid ?? [
    Math.max(2, Math.ceil(width / 36)),
    Math.max(2, Math.ceil(height / 36)),
  ];
  const vertices = points([left, top, width, height], grid);
  const { local, axes, forms } = keyforms(
    rig,
    vertices,
    layer.parent,
    layer.binding,
  );
  return {
    id: layer.id,
    group: layer.group,
    parent: layer.parent,
    left,
    top,
    width,
    height,
    x,
    y,
    page,
    mask: layer.mask ?? [],
    positions: vertices.flat(),
    local,
    indices: triangles(grid),
    uv: vertices.flatMap(([px, py]) => [
      (x + px - left) / pw,
      (y + py - top) / ph,
    ]),
    axes,
    forms: forms.map(({ at, points, alpha }) => ({
      at,
      alpha,
      delta: points.map((value, i) => value - local[i]),
    })),
  };
}
