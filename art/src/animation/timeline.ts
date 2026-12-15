import { parameters } from "../rigging/body";

type Tracks = Record<string, number[]>;
const fps = 30;
function sequence(frames: number, tracks: Tracks, loop = false) {
  const duration = frames / fps;
  let segmentCount = 0;
  const curves = Object.entries(tracks).map(([name, keys]) => {
    const id = "Param" + name;
    const control = parameters.find((p) => p.id === id);
    if (
      !control ||
      keys.length % 2 ||
      keys.length < 4 ||
      keys[0] !== 0 ||
      keys.at(-2) !== frames ||
      (loop && keys[1] !== keys.at(-1))
    )
      throw Error("Track " + id);
    const segments = [0, keys[1]];
    for (let i = 0; i < keys.length; i += 2) {
      const value = keys[i + 1];
      if (value < control.min || value > control.max)
        throw Error("Range " + id);
      if (!i) continue;
      const t = keys[i] / fps,
        previous = keys[i - 2] / fps;
      if (t <= previous) throw Error("Order " + id);
      // Restricted Bézier handles give a monotone ease on every pair of frame keys.
      const third = (t - previous) / 3;
      segments.push(
        1,
        previous + third,
        keys[i - 1],
        t - third,
        value,
        t,
        value,
      );
      segmentCount++;
    }
    return { Target: "Parameter", Id: id, Segments: segments };
  });
  return {
    Version: 3,
    Meta: {
      Duration: duration,
      Fps: fps,
      Loop: loop,
      AreBeziersRestricted: true,
      CurveCount: curves.length,
      TotalSegmentCount: segmentCount,
      TotalPointCount: curves.length + 3 * segmentCount,
      UserDataCount: 0,
      TotalUserDataSize: 0,
    },
    Curves: curves,
    UserData: [],
  };
}

function perch(side: number, hanging = false) {
  const tilt = side * -16;
  return sequence(21, {
    Perch: [0, hanging ? 180 : side * 60, 21, hanging ? 180 : side * 60],
    Brace: [0, 1, 21, 1],
    GripTurn: [0, side, 21, side],
    Hang: [0, hanging ? 1 : 0, 21, hanging ? 1 : 0],
    Peek: [0, -0.94, 6, -0.37, 12, 0.23, 17, -0.1, 21, -0.046],
    Curl: [0, 0.82, 5, 1, 13, 0.11, 18, 0.61, 21, 0.45],
    AngleZ: [0, tilt * 0.38, 10, tilt + 3, 16, tilt - 2, 21, tilt],
    AngleX: [0, 0, 13, side * 12, 21, side * 7],
    AngleY: [0, -8, 10, 9, 21, 3],
    BodyAngleZ: [0, 0, 10, side * 6, 21, side * 3],
    EarL: [0, -0.59, 8, 0.89, 15, -0.38, 21, 0.12],
    EarR: [0, -0.6, 10, 0.87, 16, -0.3, 21, 0.11],
    EyeLOpen: [0, 0.1, 6, 0.56, 11, 1, 21, 1],
    EyeROpen: [0, 0.1, 6, 0.56, 11, 1, 21, 1],
    BrowLY: [0, 0, 9, 0.92, 21, 0.18],
    BrowRY: [0, 0, 9, 0.87, 21, 0.18],
    MouthOpenY: [0, 0, 12, 0.72, 21, 0.24],
  });
}

// Consecutive pairs are a frame index and parameter value.
export const scenes = {
  PeekLeft: perch(1),
  PeekRight: perch(-1),
  PeekTop: perch(0, true),
  PeekBottom: perch(0),
  PeekCloser: sequence(13, {
    Peek: [0, -0.046, 9, 1, 13, 0.9],
    Curl: [0, 0.45, 5, 0.86, 13, 0.15],
    AngleY: [0, 3, 8, 11, 13, 6],
    EarL: [0, 0.12, 5, 0.65, 13, 0.27],
    EarR: [0, 0.11, 6, 0.52, 13, 0.08],
    MouthOpenY: [0, 0.24, 8, 0.81, 13, 0.67],
  }),
  Idle: sequence(
    210,
    {
      Breath: [0, 0, 50, 0.93, 99, 0, 150, 1, 210, 0],
      BodyAngleZ: [0, 0, 48, 1.7, 108, -1.2, 161, 1.1, 210, 0],
      AngleZ: [0, 0, 67, -3, 120, 3.5, 180, 1, 210, 0],
      AngleY: [0, 0, 46, 3, 91, -1, 140, 1.6, 210, 0],
      EyeLOpen: [0, 1, 70, 1, 73, 0, 77, 1, 181, 1, 184, 0, 188, 1, 210, 1],
      EyeROpen: [0, 1, 70, 1, 73, 0, 77, 1, 181, 1, 184, 0, 188, 1, 210, 1],
      MouthOpenY: [0, 0.68, 54, 0.56, 117, 0.71, 146, 0.49, 210, 0.68],
      EarL: [0, 0, 125, 0, 128, 0.37, 133, -0.2, 138, 0, 210, 0],
      Arm: [0, 0, 64, 0.14, 130, -0.09, 210, 0],
      Wave: [0, 0, 49, 0.08, 94, -0.07, 156, 0.12, 210, 0],
      Tail: [0, 0, 36, 0.62, 91, -0.51, 154, 0.74, 210, 0],
    },
    true,
  ),
  Greeting: sequence(
    63,
    {
      AngleX: [0, 0, 12, -7, 45, -12, 63, 0],
      AngleZ: [0, 0, 12, 11, 48, 8, 63, 0],
      BodyAngleZ: [0, 0, 15, 3, 43, 1, 63, 0],
      Wave: [
        0, 0, 7, -0.8, 15, 1, 24, -0.95, 33, 0.92, 42, -0.8, 50, 0.65, 56,
        -0.22, 63, 0,
      ],
      Arm: [0, 0, 22, 0.61, 45, 0.35, 63, 0],
      EyeROpen: [0, 1, 31, 1, 35, 0, 45, 0, 51, 1, 63, 1],
      BrowLY: [0, 0, 15, 0.75, 51, 0.37, 63, 0],
      MouthOpenY: [
        0, 0.68, 9, 1, 22, 0.52, 31, 0.96, 38, 0.33, 47, 0.91, 63, 0.68,
      ],
      MouthForm: [0, 0, 14, 0.85, 49, 1, 63, 0],
      Tail: [0, 0, 12, 1, 27, -0.7, 41, 0.56, 63, 0],
    },
    false,
  ),
  Pat: sequence(66, {
    AngleX: [0, 0, 15, 9, 36, -10, 56, 1, 66, 0],
    AngleZ: [0, 0, 16, -13, 39, 11, 57, -3, 66, 0],
    Pat: [0, 0, 10, 1, 23, 0.28, 33, 0.94, 50, 0.2, 66, 0],
    EyeLOpen: [0, 1, 7, 0, 53, 0, 61, 1, 66, 1],
    EyeROpen: [0, 1, 7, 0, 53, 0, 61, 1, 66, 1],
    Cheek: [0, 0, 11, 0.97, 44, 1, 66, 0],
    EarL: [0, 0, 12, -0.8, 30, -0.42, 52, -0.74, 66, 0],
    EarR: [0, 0, 12, -0.9, 28, -0.76, 43, -0.91, 66, 0],
    MouthOpenY: [0, 0.68, 12, 0, 34, 0, 42, 0.41, 66, 0.68],
    MouthForm: [0, 0, 9, 0.94, 52, 1, 66, 0],
    Tail: [0, 0, 25, 0.85, 52, -0.4, 66, 0],
  }),
  Twitch: sequence(33, {
    EarL: [
      0, 0, 4, 1, 8, -0.58, 13, 0.91, 18, -0.48, 23, 0.3, 29, -0.08, 33, 0,
    ],
    EarR: [0, 0, 7, -0.37, 13, 0.18, 21, -0.06, 33, 0],
    AngleZ: [0, 0, 7, 9, 18, 5, 33, 0],
    BrowLY: [0, 0, 8, 0.96, 20, 0.5, 33, 0],
    EyeLOpen: [0, 1, 5, 0, 11, 0.07, 16, 1, 33, 1],
    MouthOpenY: [0, 0.68, 8, 0.19, 22, 0.39, 33, 0.68],
  }),
  Happy: sequence(54, {
    Jump: [
      0, 0, 5, -0.65, 12, 0.83, 19, 0, 22, -0.65, 29, 0.57, 36, -0.4, 41, 0.14,
      46, -0.07, 54, 0,
    ],
    AngleZ: [0, 0, 12, -9, 28, 11, 43, -5, 54, 0],
    Wave: [0, 0, 13, 0.66, 23, -0.51, 33, 0.57, 45, -0.38, 54, 0],
    Arm: [0, 0, 15, 1, 25, 0.51, 33, 0.81, 54, 0],
    EarL: [0, 0, 10, 0.8, 22, -0.51, 34, 0.73, 54, 0],
    EarR: [0, 0, 12, 0.87, 23, -0.42, 37, 0.63, 54, 0],
    Spark: [0, 0, 5, 1, 41, 1, 54, 0],
    Cheek: [0, 0, 5, 0.86, 39, 1, 54, 0],
    Tail: [0, 0, 9, -0.74, 18, 0.96, 28, -1, 38, 0.74, 54, 0],
    MouthOpenY: [0, 0.68, 7, 1, 42, 1, 54, 0.68],
    MouthForm: [0, 0, 8, 1, 45, 0.92, 54, 0],
  }),
  Sleep: sequence(
    144,
    {
      Breath: [0, 0, 68, 0.82, 144, 0],
      AngleZ: [0, 11, 64, 14, 144, 11],
      AngleY: [0, -9, 62, -5, 144, -9],
      Pat: [0, 0.88, 71, 0.62, 144, 0.88],
      EarL: [0, -0.6, 87, -0.54, 144, -0.6],
      EarR: [0, -0.61, 54, -0.78, 144, -0.61],
      EyeLOpen: [0, 0, 144, 0],
      EyeROpen: [0, 0, 144, 0],
      MouthOpenY: [0, 0, 144, 0],
      MouthForm: [0, -0.78, 144, -0.78],
      Tail: [0, -0.47, 71, 0.19, 144, -0.47],
    },
    true,
  ),
  Transfer: sequence(15, {
    Jump: [0, 0, 7, -0.87, 15, 1],
    AngleY: [0, 0, 6, -9, 15, 12],
    Arm: [0, 0, 15, 0.76],
    Wave: [0, 0, 15, -0.78],
    EyeLOpen: [0, 1, 6, 0, 11, 1, 15, 1],
    EyeROpen: [0, 1, 6, 0, 11, 1, 15, 1],
  }),
  Land: sequence(24, {
    Jump: [0, 1, 6, -0.89, 12, 0.31, 17, -0.21, 21, 0.06, 24, 0],
    AngleY: [0, 12, 7, -9, 15, 4, 24, 0],
    Arm: [0, 0.76, 9, -0.55, 15, 0.29, 24, 0],
    Wave: [0, -0.78, 9, 0.84, 15, -0.12, 24, 0],
    EarL: [0, 0.54, 7, -0.85, 14, 0.48, 24, 0],
    EarR: [0, 0.54, 7, -0.85, 14, 0.48, 24, 0],
    Tail: [0, 0.82, 7, -0.71, 14, 0.28, 24, 0],
    EyeLOpen: [0, 1, 4, 1, 7, 0, 10, 1, 24, 1],
    EyeROpen: [0, 1, 4, 1, 7, 0, 10, 1, 24, 1],
  }),
};
