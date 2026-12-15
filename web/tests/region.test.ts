import { test, expect } from "bun:test";
import { runs } from "../src/live2d/silhouette";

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
