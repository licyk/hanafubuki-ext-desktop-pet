import type shape from "../../../model/Hana.physics3.json";
import type { Parameters } from "./core";

type Physics = typeof shape;
type Setting = Physics["PhysicsSettings"][number];
type Range = Setting["Normalization"]["Angle"];
const rad = Math.PI / 180;
function axis(p: Parameters, i: number, n: Range) {
  const base = p.defaultValues[i];
  const negative = (n.Default - n.Minimum) / (base - p.minimumValues[i] || 1);
  const positive = (n.Maximum - n.Default) / (p.maximumValues[i] - base || 1);
  return () => {
    const delta = p.values[i] - base;
    return n.Default + delta * (delta < 0 ? negative : positive);
  };
}

// Two constrained, damped pendulums per strand in the model's rotating frame.
// The root follows the animated pose. The distal particle inherits the motion
// of the proximal one, so long ribbon ends trail the rest of the ornament.
function strand(p: Parameters, setting: Setting) {
  const inputs = setting.Input.map((i) => ({
    axis: axis(
      p,
      p.ids.indexOf(i.Source.Id),
      i.Type === "Angle"
        ? setting.Normalization.Angle
        : setting.Normalization.Position,
    ),
    type: i.Type,
    weight: (i.Weight / 100) * (i.Reflect ? -1 : 1),
  }));
  const outputs = setting.Output.map((o) => ({
    index: p.ids.indexOf(o.Destination.Id),
    vertex: o.VertexIndex,
    amount: ((o.Scale * o.Weight) / 100) * (o.Reflect ? -1 : 1),
  }));
  const nodes = setting.Vertices.map(
    ({ Position, Radius, Delay, Mobility, Acceleration }) => ({
      x: Position.X,
      y: Position.Y,
      dx: 0,
      dy: 0,
      angle: 0,
      r: Radius,
      delay: Delay,
      mobility: Mobility,
      g: Acceleration,
    }),
  );
  let oldX = 0,
    oldY = 0,
    oldAngle = 0;
  function reset() {
    for (const [i, node] of nodes.entries()) {
      const position = setting.Vertices[i].Position;
      node.x = position.X;
      node.y = position.Y;
      node.dx = node.dy = node.angle = 0;
    }
    oldX = oldY = oldAngle = 0;
  }
  function advance(seconds: number, step: number) {
    let x = 0,
      y = 0,
      angle = 0;
    for (const input of inputs) {
      const value = input.axis() * input.weight;
      if (input.type === "X") x += value;
      else if (input.type === "Y") y += value;
      else angle += value * rad;
    }
    const steps = Math.max(1, Math.ceil(seconds / step));
    const dt = seconds / steps;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      nodes[0].x = oldX + (x - oldX) * t;
      nodes[0].y = oldY + (y - oldY) * t;
      const tilt = oldAngle + (angle - oldAngle) * t;
      const gx = Math.sin(tilt),
        gy = Math.cos(tilt);
      for (let i = 1; i < nodes.length; i++) {
        const node = nodes[i],
          parent = nodes[i - 1];
        const accel =
          (dt * dt * node.g * node.r * 5) / (node.delay * node.delay);
        const dx = node.x + node.dx * dt + gx * accel - parent.x;
        const dy = node.y + node.dy * dt + gy * accel - parent.y;
        node.angle = Math.atan2(dx, dy);
        const length = node.r / (Math.hypot(dx, dy) || 1);
        const nx = parent.x + dx * length,
          ny = parent.y + dy * length;
        const decay = node.mobility ** (dt / step);
        node.dx = ((nx - node.x) * decay) / dt;
        node.dy = ((ny - node.y) * decay) / dt;
        node.x = nx;
        node.y = ny;
      }
    }
    oldX = x;
    oldY = y;
    oldAngle = angle;
    for (const { index, vertex, amount } of outputs) {
      const delta = nodes[vertex].angle - nodes[vertex - 1].angle;
      const value = delta * amount;
      p.values[index] = Math.max(
        p.minimumValues[index],
        Math.min(p.maximumValues[index], value),
      );
    }
  }
  return { advance, reset };
}

export function physics(p: Parameters, setup: Physics) {
  const strands = setup.PhysicsSettings.map((setting) => strand(p, setting));
  const step = 1 / setup.Meta.Fps;
  return {
    advance(dt: number) {
      if (dt <= 0) return;
      for (const chain of strands) chain.advance(dt, step);
    },
    reset() {
      for (const chain of strands) chain.reset();
    },
  };
}
