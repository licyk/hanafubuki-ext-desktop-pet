import { expect, test } from "bun:test";
import { hana } from "./hana";
import { contains } from "../src/live2d/hit";
import { projection } from "../src/live2d/projection";
import definition from "../../model/Hana.model3.json";
import { existsSync } from "node:fs";

test("the shipped Cubism mesh graph has fixed order, earlier mask sources and in-range atlas pages", () => {
  const { model, release } = hana();
  try {
    model.update();
    expect(model.getLastError()).toBe(0);
    const { drawables: mesh } = model;
    expect(
      mesh.vertexUvs.reduce((sum, uv) => sum + uv.length / 2, 0),
    ).toBeLessThan(65536);
    for (const name of definition.FileReferences.Textures)
      expect(existsSync("../model/" + name)).toBe(true);
    for (const { Id } of definition.HitAreas) expect(mesh.ids).toContain(Id);
    const order = Array.from(model.getRenderOrders());
    for (let i = 0; i < mesh.count; i++) {
      expect(mesh.textureIndices[i]).toBeLessThan(
        definition.FileReferences.Textures.length,
      );
      expect(mesh.masks[i].length).toBeLessThanOrEqual(1);
      for (const mask of mesh.masks[i]) {
        expect(mask).toBeLessThan(255);
        expect(order[mask]).toBeLessThan(order[i]);
      }
      expect(order[i]).toBe(i);
    }
    for (const limit of [
      model.parameters.minimumValues,
      model.parameters.maximumValues,
    ]) {
      model.parameters.values.set(limit);
      model.update();
      expect(model.getLastError()).toBe(0);
      expect(Array.from(model.getRenderOrders())).toEqual(order);
      expect(mesh.vertexPositions.every((v) => v.every(Number.isFinite))).toBe(
        true,
      );
    }
  } finally {
    release();
  }
});

test("projection, alpha and animated vertices participate in picking", () => {
  const { model, release } = hana();
  try {
    model.update();
    const { drawables: mesh } = model;
    const hand = mesh.ids.indexOf("HandL");
    const [x, y] = [(248 - 512) / 1024, (768 - 739) / 1024];
    for (const size of ["small", "normal", "large"] as const) {
      const {
        matrix: [mx, my, tx, ty],
        unproject,
      } = projection(model.canvasinfo, 240, 316, size);
      const [px, py] = unproject(
        (mx * x + tx + 1) * 120,
        (1 - ty - my * y) * 158,
      );
      expect(px).toBeCloseTo(x, 5);
      expect(py).toBeCloseTo(y, 5);
      expect(contains(mesh, hand, px, py, () => true)).toBe(true);
      expect(contains(mesh, hand, px, py, () => false)).toBe(false);
    }
    model.parameters.values[model.parameters.ids.indexOf("ParamWave")] = 1;
    model.update();
    expect(contains(mesh, hand, x, y, () => true)).toBe(false);
  } finally {
    release();
  }
});
