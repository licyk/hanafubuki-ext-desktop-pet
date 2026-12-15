import { rotate, type Zone, type Param, type Binding } from "./mesh";

const parameters: Param[] = [];
function control(id: string, name: string, min = -1, rest = 0, max = 1) {
  parameters.push({ id: "Param" + id, name, min, default: rest, max });
}
control("AngleX", "Head yaw", -30, 0, 30);
control("AngleY", "Head pitch", -30, 0, 30);
control("AngleZ", "Head roll", -25, 0, 25);
control("BodyAngleZ", "Balance", -10, 0, 10);
control("Breath", "Breathing", 0, 0);
control("Jump", "Spring & settle");
control("Pat", "Lean into a pat", 0, 0);
control("Wave", "Greeting");
control("Arm", "Reach");
control("Tail", "Tail curl");
control("Skirt", "Pleats");
control("Bow", "Uniform bow");
control("EarL", "Left ear");
control("EarR", "Right ear");
control("HairFront", "Fringe");
control("HairSide", "Side locks");
control("Ribbon", "Hair ribbon");
control("EyeLOpen", "Left eyelid", 0, 1);
control("EyeROpen", "Right eyelid", 0, 1);
control("EyeBallX", "Gaze X");
control("EyeBallY", "Gaze Y");
control("BrowLY", "Left eyebrow");
control("BrowRY", "Right eyebrow");
control("MouthOpenY", "Mouth height", 0, 0.68);
control("MouthForm", "Mouth corners");
control("Cheek", "Blush", 0, 0);
control("Spark", "Starry eyes", 0, 0);
parameters.push({
  id: "ParamPerch",
  name: "Edge orientation",
  min: -60,
  default: 0,
  max: 180,
  keys: [-60, 0, 60, 120, 180],
});
control("Brace", "Forearms against the edge", 0, 0);
control("GripTurn", "Wrist rotation");
control("Peek", "Peek past the paws");
control("Hang", "Inverted gravity", 0, 0);
control("Curl", "Fingertip pressure", 0, 0);
export { parameters };

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export function hinge(
  axis: string,
  cx: number,
  cy: number,
  degrees: number,
): Binding {
  return {
    axes: [axis],
    at: (x, y, rate) => rotate(x, y, cx, cy, degrees * rate),
  };
}
export function sway(
  axis: string,
  start: number,
  length: number,
  distance: number,
): Binding {
  return {
    axes: [axis],
    at: (x, y, v) => {
      const amplitude = clamp((y - start) / length);
      return [
        x + distance * v * amplitude ** 1.7,
        y - Math.abs(distance) * v * v * amplitude ** 2 * 0.08,
      ];
    },
  };
}

/** Hang the distal locks from their own roots when the cat is upside down. */
export function hanging(
  binding: Binding,
  cx: number,
  cy: number,
  degrees: number,
): Binding {
  return {
    axes: [...binding.axes, "ParamHang"],
    at(x, y, swing, hanging) {
      const moved = binding.at!(x, y, swing);
      return rotate(...moved, cx, cy, degrees * hanging);
    },
  };
}

export const zones: Zone[] = [
  {
    id: "Perch",
    box: [0, 0, 1024, 1536],
    grid: [4, 6],
    ...hinge("ParamPerch", 512, 768, 1),
  },
  {
    id: "Pull",
    parent: "Perch",
    box: [0, 0, 1024, 1536],
    grid: [6, 9],
    axes: ["ParamGripTurn", "ParamPeek"],
    at: (x, y, side, amount) => {
      const reach = amount * (amount < 0 ? 416 : 133);
      const weight = 1 - 0.65 * clamp((y - 746) / 722);
      return [
        x + side * weight * (92 + reach * 0.5),
        y + 10 * Math.abs(side) - reach * weight * (1 - Math.abs(side) * 0.134),
      ];
    },
  },
  {
    id: "Hold",
    parent: "Perch",
    box: [158, 556, 708, 349],
    grid: [9, 5],
    axes: ["ParamGripTurn", "ParamCurl"],
    at: (x, y, side, curl) =>
      rotate(
        x + Math.sign(512 - x) * 12 * curl,
        y + 13 * curl,
        512,
        768,
        side * 30,
      ),
  },
  {
    id: "Spring",
    parent: "Pull",
    box: [0, 0, 1024, 1536],
    grid: [5, 8],
    axes: ["ParamJump"],
    at: (x, y, j) => [
      x + (x - 507) * -j * 0.04,
      y - 70 * Math.max(0, j) + (y - 1500) * Math.min(0, j) * 0.075,
    ],
  },
  {
    id: "Posture",
    parent: "Spring",
    box: [35, 15, 955, 1320],
    grid: [7, 9],
    axes: ["ParamBodyAngleZ", "ParamBreath"],
    at: (x, y, z, b) => {
      const chest = Math.exp(-(((y - 824) / 215) ** 2));
      return rotate(
        x + (x - 520) * b * 0.018 * chest,
        y - 9 * b * clamp((1175 - y) / 385),
        514,
        1094,
        z * 0.42,
      );
    },
  },
  {
    id: "Head",
    parent: "Posture",
    box: [38, 18, 952, 786],
    grid: [6, 6],
    axes: ["ParamAngleZ", "ParamPat"],
    at: (x, y, roll, pat) => rotate(x, y + pat * 26, 515, 610, roll * 0.46),
  },
  {
    id: "Turn",
    parent: "Head",
    box: [44, 20, 947, 786],
    grid: [14, 12],
    axes: ["ParamAngleX", "ParamAngleY"],
    at: (x, y, yaw, pitch) => {
      const edge = (x - 514) / 410;
      const away = (y - 434) / 421;
      const depth = 1 - 0.72 * edge * edge - 0.51 * away * away;
      return [
        x + yaw * depth - 0.15 * edge * Math.abs(yaw),
        y - 0.78 * pitch * depth + 0.18 * yaw * edge * away,
      ];
    },
  },
  {
    id: "Expression",
    parent: "Turn",
    box: [232, 250, 572, 503],
    grid: [8, 7],
    axes: ["ParamAngleX", "ParamAngleY"],
    at: (x, y, yaw, pitch) => [
      x + yaw * (0.85 - 0.5 * ((x - 512) / 270) ** 2),
      y - pitch * (0.71 - 0.45 * ((y - 538) / 200) ** 2),
    ],
  },
  {
    id: "Uniform",
    parent: "Posture",
    box: [256, 947, 490, 365],
    grid: [8, 7],
    ...sway("ParamSkirt", 1006, 280, 34),
  },
  {
    id: "Greet",
    parent: "Posture",
    box: [117, 616, 320, 399],
    grid: [7, 9],
    ...hinge("ParamWave", 331, 914, 17),
  },
  {
    id: "Wrist",
    parent: "Greet",
    box: [166, 617, 213, 252],
    grid: [7, 7],
    ...hinge("ParamWave", 296, 802, 12),
  },
  {
    id: "Reach",
    parent: "Posture",
    box: [578, 734, 307, 423],
    grid: [7, 8],
    ...hinge("ParamArm", 655, 811, -13),
  },
  {
    id: "Garnet",
    parent: "Posture",
    box: [401, 803, 256, 238],
    grid: [6, 6],
    ...hinge("ParamBow", 531, 862, 9),
  },
  {
    id: "Flower",
    parent: "Turn",
    box: [666, 239, 299, 469],
    grid: [6, 7],
    ...hinge("ParamRibbon", 762, 373, -6),
  },
];
