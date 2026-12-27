import { rotate, type Zone, type XY } from "./mesh";

export function pull(x: number, y: number, side: number, amount: number): XY {
  const reach = amount * (amount < 0 ? 416 : 133);
  const weight = 1 - 0.65 * Math.min(1, Math.max(0, (y - 746) / 722));
  return [
    x + side * weight * (109 + reach * 0.5),
    y - 19 * Math.abs(side) - reach * weight * (1 - Math.abs(side) * 0.134),
  ];
}

// Work in ledge coordinates, then turn the two bones into the Perch frame.
// The wrist stays planted while the elbow folds away from the face.
function arm(right: boolean, forearm: boolean): Zone {
  const wrist = right ? 715 : 309;
  const start = forearm ? 728 : 868;
  return {
    id: (forearm ? "GripForearm" : "GripUpperArm") + (right ? "R" : "L"),
    parent: "Perch",
    box: [wrist - 100, start - 70, 200, 280],
    grid: [5, 7],
    axes: ["ParamGripTurn", "ParamPeek"],
    at(x, y, side, peek) {
      if (!side) return [x, y];
      const high = right ? side < 0 : side > 0;
      const reach = Math.max(0, peek);
      const ledge = (u: number, v: number) => rotate(u, v, 512, 768, side * 30);
      // Fold the sleeve behind the ledge under the cuff. The canvas clips
      // the returning elbow, keeping the visible fabric fully opaque.
      const elbow = ledge(
        wrist + side * reach * (high ? 112 : 120),
        900 - reach * (high ? 102 : 154),
      );
      const from = forearm ? ledge(wrist, 774 - 36 * reach) : elbow;
      // Keep the shoulder under the collar as it passes behind the edge.
      const tucked = ledge(512 + side * (high ? 0 : 210), 915);
      const shoulder = pull(right ? 647 : 391, 808, side, 1);
      const to: XY = forearm
        ? elbow
        : [
            tucked[0] + (shoulder[0] - tucked[0]) * reach,
            tucked[1] + (shoulder[1] - tucked[1]) * reach,
          ];
      const dx = to[0] - from[0],
        dy = to[1] - from[1];
      const across = (x - wrist) / Math.hypot(dx, dy);
      const t = (y - start) / 140;
      return [from[0] + dx * t + dy * across, from[1] + dy * t - dx * across];
    },
  };
}

export const gripArms = [
  arm(false, false),
  arm(true, false),
  arm(false, true),
  arm(true, true),
];
