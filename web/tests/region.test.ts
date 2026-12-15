import { test, expect } from "bun:test";
import { runs, silhouette } from "../src/live2d/silhouette";
import { projection } from "../src/live2d/projection";
import { hana } from "./hana";

test("aligned scan lines merge but internal gaps and empty rows remain passable", () => {
  const data = Uint8Array.from([
    0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0,
  ]);
  expect(runs(data, 6, 4)).toEqual([
    [1, 0, 2, 2],
    [4, 0, 1, 1],
    [4, 1, 2, 1],
    [1, 3, 2, 1],
  ]);
  expect(runs(new Uint8Array(8), 4, 2)).toEqual([]);
});

test("the moving mask includes the previous pose, drops older pixels and resets when still", () => {
  const { model, release } = hana();
  try {
    const map = silhouette(model.drawables, []);
    const view = projection(model.canvasinfo, 16, 6, "normal");
    const pose = (x: number, sweep = true) => {
      const data = new Uint8ClampedArray(16 * 6 * 4);
      data[4 * (16 + x) + 3] = 255;
      return map(
        view,
        16,
        6,
        { data, width: 16, height: 6 } as ImageData,
        0,
        sweep,
      );
    };
    expect(pose(1)).toEqual([[1, 1, 1, 1]]);
    expect(pose(4)).toEqual([
      [1, 1, 1, 1],
      [4, 1, 1, 1],
    ]);
    expect(pose(5)).toEqual([[4, 1, 2, 1]]);
    expect(pose(8, false)).toEqual([[8, 1, 1, 1]]);
  } finally {
    release();
  }
});
