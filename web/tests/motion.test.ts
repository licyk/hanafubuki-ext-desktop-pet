import { projection } from "../src/live2d/projection";
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { hana } from "./hana";
import {
  animation,
  sample,
  type Action,
  type Assets,
} from "../src/live2d/motion";
import { physics } from "../src/live2d/physics";
import manifest from "../../model/Hana.model3.json";

const refs = manifest.FileReferences;
function read(file: string) {
  return JSON.parse(readFileSync("../model/" + file, "utf8"));
}
const scene: Assets = {
  motions: Object.fromEntries(
    Object.entries(refs.Motions).map(([name, [m]]) => [
      name,
      { ...read(m.File), ...m },
    ]),
  ),
  expressions: Object.fromEntries(
    refs.Expressions.map((e) => [e.Name, read(e.File)]),
  ),
  physics: read(refs.Physics),
};
const style = {
  paused: false,
  reduced: false,
  follow: true,
  expression: "Normal" as const,
};
const aim = { x: 0, y: 0 };

test("all motion keyframes match the evaluator, including ends of restricted Béziers", () => {
  for (const motion of Object.values(scene.motions)) {
    for (const curve of motion.Curves) {
      const keys = curve.Segments;
      expect(sample(keys, 0)).toBe(keys[1]);
      for (let i = 2; i < keys.length; i += 7) {
        expect(keys[i]).toBe(1);
        expect(sample(keys, keys[i + 5])).toBeCloseTo(keys[i + 6], 5);
      }
    }
  }
});

test("play every scene through Core without invalid geometry or parameter overflow", () => {
  const { model, release } = hana();
  try {
    const p = model.parameters;
    const actor = animation(p, scene);
    for (const [name, motion] of Object.entries(scene.motions)) {
      const seconds = actor.play(name as Action);
      for (let i = 0; i < seconds * 30 + 1; i++) {
        actor.step(1 / 30, style, {
          x: Math.sin(i * 0.03),
          y: Math.cos(i * 0.05),
        });
        expect(
          p.values.every(
            (v, i) => v >= p.minimumValues[i] && v <= p.maximumValues[i],
          ),
        ).toBeTrue();
        model.update();
        expect(model.getLastError()).toBe(0);
        expect(
          model.drawables.vertexPositions.every((v) =>
            v.every(Number.isFinite),
          ),
        ).toBeTrue();
      }
      if (!motion.Meta.Loop && name !== "Transfer")
        expect(actor.action).toBe("Idle");
    }
  } finally {
    release();
  }
});

test("the selected ear moves first and the eyes stay closed across a sleep loop", () => {
  const { model, release } = hana();
  try {
    const p = model.parameters;
    const read = (name: string) => p.values[p.ids.indexOf("Param" + name)];
    const actor = animation(p, scene);
    actor.play("Twitch", true);
    actor.step(0.14, style, aim);
    expect(read("EarR")).toBeGreaterThan(0.9);
    expect(read("EyeROpen")).toBeLessThan(read("EyeLOpen"));
    actor.play("Sleep");
    for (let i = 0; i < 310; i++) {
      actor.step(1 / 30, style, aim);
      if (i > 12) expect(read("EyeLOpen")).toBe(0);
    }
    actor.play("Happy");
    actor.step(
      0.2,
      { ...style, reduced: true, expression: "Smile" },
      { x: 0.75, y: 0.9 },
    );
    expect(read("Jump")).toBe(0);
    expect(read("EyeBallX")).toBe(0);
    expect(read("Cheek")).toBeGreaterThan(0.6);
  } finally {
    release();
  }
});

test("suspended hair, ribbons and clothes swing then settle at different frame rates", () => {
  const { model, release } = hana();
  try {
    const p = model.parameters;
    for (const fps of [10, 30, 60]) {
      const dynamics = physics(p, scene.physics);
      const tracks = ["HairFront", "HairSide", "Ribbon", "Skirt", "Bow"].map(
        (name) => p.ids.indexOf("Param" + name),
      );
      const peaks = tracks.map(() => 0);
      const set = (name: string, value: number) =>
        (p.values[p.ids.indexOf("Param" + name)] = value);
      for (let i = 0; i < fps * 7; i++) {
        const amount = i < fps ? Math.sin((i / fps) * Math.PI * 2) : 0;
        set("AngleZ", amount * 18);
        set("AngleX", amount * 12);
        set("Jump", amount * 0.55);
        set("BodyAngleZ", amount * 5);
        dynamics.advance(1 / fps);
        tracks.forEach(
          (index, k) =>
            (peaks[k] = Math.max(peaks[k], Math.abs(p.values[index]))),
        );
      }
      expect(peaks.every((v) => v > 0.015 && v <= 1)).toBeTrue();
      expect(
        tracks.every((index) => Math.abs(p.values[index]) < 0.01),
      ).toBeTrue();
    }
  } finally {
    release();
  }
});

test("peeking reverses a reach, holds it in the menu and keeps each grip during a reaction", () => {
  const { model, release } = hana();
  try {
    const p = model.parameters;
    const actor = animation(p, scene);
    const read = (name: string) => p.values[p.ids.indexOf("Param" + name)];
    const advance = (n: number) => {
      for (let i = 0; i < n; i++) actor.step(1 / 30, style, aim);
      model.update();
      return read("Peek");
    };
    for (const [edge, angle] of [
      ["left", 60],
      ["right", -60],
      ["top", 180],
      ["bottom", 0],
    ] as const) {
      actor.place(edge);
      expect(advance(1)).toBeLessThan(-0.6);
      const held = advance(23);
      expect(held).toBeCloseTo(-0.046);
      expect(read("Perch")).toEqual(angle);
      expect(read("Brace")).toEqual(1);
      expect(read("Hang")).toBe(edge === "top" ? 1 : 0);
      actor.peek.hover(true);
      const reaching = advance(5);
      expect(reaching).toBeGreaterThan(held);
      actor.peek.hover(false);
      expect(advance(8)).toEqual(reaching);
      const retreat = advance(3);
      expect(retreat).toBeLessThan(reaching);
      actor.peek.hover(true);
      expect(advance(2)).toEqual(reaching);
      actor.peek.menu(true);
      actor.peek.hover(false);
      expect(advance(12)).toBe(reaching);
      actor.peek.menu(false);
      actor.play("Pat");
      expect(advance(10)).toBeLessThan(reaching);
      expect(read("EyeLOpen")).toBe(0);
      expect(read("Perch")).toBe(angle);
      actor.play("Twitch", true);
      advance(4);
      expect(read("EarR")).toBeGreaterThan(0.85);
      actor.step(1 / 30, { ...style, paused: true }, aim);
      expect(read("Perch")).toBe(angle);
      expect(read("Brace")).toBe(1);
      expect(read("Peek")).toBe(held);
    }
    actor.place(null);
    actor.play("Land");
    advance(1);
    expect(read("Perch")).toBe(0);
    expect(read("Brace")).toBe(0);
    expect(read("Jump")).toBeGreaterThan(0.5);
  } finally {
    release();
  }
});

test("both side grips stay inside the frame through entry, reach and pat", () => {
  const { model, release } = hana();
  try {
    const { parameters: p, drawables: mesh } = model;
    const actor = animation(p, scene);
    const paws = ["PawL", "PawR"].map((id) => mesh.ids.indexOf(id));
    for (const edge of ["left", "right"] as const) {
      actor.place(edge);
      const { unproject } = projection(
        model.canvasinfo,
        248,
        344,
        "normal",
        edge,
      );
      const [left] = unproject(0, 0);
      const [right] = unproject(248, 0);
      for (let frame = 0; frame < 110; frame++) {
        if (frame === 21) actor.peek.hover(true);
        if (frame === 36) actor.play("Pat");
        if (frame === 60) actor.peek.hover(false);
        actor.step(1 / 30, style, aim);
        model.update();
        for (const paw of paws) {
          expect(mesh.opacities[paw]).toBe(1);
          const points = mesh.vertexPositions[paw];
          expect(
            points.every((v, i) => i % 2 === 1 || (v >= left && v <= right)),
          ).toBeTrue();
        }
      }
    }
  } finally {
    release();
  }
});

test("a pat bends the body and keeps the underlying side lean", () => {
  const { model, release } = hana();
  try {
    const p = model.parameters;
    const actor = animation(p, scene);
    const read = (name: string) => p.values[p.ids.indexOf("Param" + name)];
    for (const edge of [null, "left", "right"] as const) {
      actor.place(edge);
      for (let i = 0; i < 30; i++) actor.step(1 / 30, style, aim);
      const roll = read("AngleZ");
      actor.play("Pat");
      for (let i = 1; i <= 67; i++) {
        actor.step(1 / 30, style, aim);
        if (edge) expect(Math.abs(read("AngleZ") - roll)).toBeLessThan(5);
        if (i === 10) {
          expect(read("Jump")).toBeLessThan(0);
          expect(read("Pat")).toBeGreaterThan(0);
        }
      }
      expect(read("Jump")).toBe(0);
      expect(read("Pat")).toBe(0);
    }
  } finally {
    release();
  }
});
