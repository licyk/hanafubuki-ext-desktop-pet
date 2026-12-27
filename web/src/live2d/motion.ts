import type { WindowEdge } from "@hanafubuki/extension-sdk/frame";
import type { Parameters } from "./core";
import { physics } from "./physics";
import { peeking } from "./peek";
import type idle from "../../../model/motions/Idle.motion3.json";
import type face from "../../../model/expressions/Normal.exp3.json";
import type manifest from "../../../model/Hana.model3.json";
import type dynamics from "../../../model/Hana.physics3.json";
export type Motion = typeof idle;
export type Expression = typeof face;
export type Action = keyof typeof manifest.FileReferences.Motions;
export const faces = ["Normal", "Smile", "Surprise", "Sleep"] as const;
export type Face = (typeof faces)[number];
export type Direction = { x: number; y: number };
export interface Assets {
  motions: Record<string, Motion & { FadeInTime: number; FadeOutTime: number }>;
  expressions: Record<string, Expression>;
  physics: typeof dynamics;
}
export type Style = {
  paused: boolean;
  reduced: boolean;
  follow: boolean;
  expression: Face;
};

function ease(rate: number) {
  const u = Math.min(1, Math.max(0, rate));
  return u * u * (3 - 2 * u);
}
/** All curves emitted by the bundled timeline use restricted cubic Béziers. */
export function sample(v: number[], time: number) {
  if (time <= v[0]) return v[1];
  for (let i = 2; i < v.length; i += 7) {
    if (time > v[i + 5]) continue;
    const t = (time - v[i - 2]) / (v[i + 5] - v[i - 2]),
      s = 1 - t;
    return (
      s * s * s * v[i - 1] +
      3 * s * s * t * v[i + 2] +
      3 * s * t * t * v[i + 4] +
      t * t * t * v[i + 6]
    );
  }
  return v[v.length - 1];
}
function mirror(id: string) {
  return id.endsWith("L")
    ? id.slice(0, -1) + "R"
    : id.endsWith("R")
      ? id.slice(0, -1) + "L"
      : id.replace(/(Brow|Eye)L/, "$1R");
}
function compile(
  p: Parameters,
  motion: Assets["motions"][string],
  reverse = false,
) {
  const tracks = motion.Curves.map(({ Id, Segments }) => ({
    i: p.ids.indexOf(reverse ? mirror(Id) : Id),
    keys: Segments,
    sign: reverse && Id === "ParamAngleZ" ? -1 : 1,
  }));
  const span = motion.Meta.Duration;
  const weight = (t: number) => {
    const fadeIn = motion.FadeInTime ? ease(t / motion.FadeInTime) : 1;
    const fadeOut =
      motion.FadeOutTime && !motion.Meta.Loop
        ? ease((span - t) / motion.FadeOutTime)
        : 1;
    return Math.min(fadeIn, fadeOut);
  };
  return {
    span,
    loop: motion.Meta.Loop,
    apply(t: number) {
      const influence = weight(t);
      if (motion.Meta.Loop) t %= span;
      for (const { i, keys, sign } of tracks)
        p.values[i] += (sample(keys, t) * sign - p.values[i]) * influence;
    },
  };
}

export function animation(p: Parameters, assets: Assets) {
  const clips = Object.fromEntries(
    Object.entries(assets.motions).map(([name, motion]) => [
      name,
      compile(p, motion),
    ]),
  );
  const twitchR = compile(p, assets.motions.Twitch, true);
  const expressions = Object.fromEntries(
    Object.entries(assets.expressions).map(([name, expression]) => [
      name,
      expression.Parameters.map((item) => ({
        i: p.ids.indexOf(item.Id),
        value: item.Value,
      })),
    ]),
  );
  const peek = peeking(clips);
  const chains = physics(p, assets.physics);
  const index = Object.fromEntries(p.ids.map((name, i) => [name.slice(5), i]));
  const gaze = { x: 0, y: 0 };
  let active: Action = "Idle",
    elapsed = 0,
    idleTime = 0,
    previous: Float32Array | undefined;
  let mirrored = false;
  function play(name: Action, rightEar = false) {
    previous = name === "Land" ? undefined : p.values.slice();
    active = name;
    elapsed = 0;
    mirrored = rightEar;
    return clips[name].span;
  }
  function expression(face: Face) {
    for (const { i, value } of expressions[face]) p.values[i] = value;
  }
  function pat(t: number) {
    const v = p.values;
    const yaw = v[index.AngleX];
    const roll = v[index.AngleZ];
    v[index.AngleX] = v[index.AngleZ] = 0;
    clips.Pat.apply(t);
    // The pat is relative to the current lean, including an inverted or side grip.
    const sway = v[index.AngleZ];
    v[index.AngleZ] = roll + sway * 0.32;
    v[index.AngleX] = yaw + v[index.AngleX] * 0.45;
    v[index.BodyAngleZ] += sway * 0.24;
    // Transfer most of the pressure to the spring rooted at the feet.
    const pressure = v[index.Pat];
    v[index.Jump] = -pressure * 0.22;
    v[index.Pat] = pressure * 0.25;
    v[index.AngleY] -= pressure * 4;
    return pressure;
  }
  function step(seconds: number, style: Style, aim: Direction) {
    const v = p.values;
    v.set(p.defaultValues);
    if (style.paused || style.reduced) {
      chains.reset();
      gaze.x = gaze.y = 0;
      peek.step(0, true);
      expression(style.expression);
      return;
    }
    elapsed += seconds;
    idleTime += seconds;
    const idle = clips.Idle;
    idle.apply(idleTime);
    const blink = v[index.EyeLOpen];
    const flick = v[index.EarL];
    peek.step(seconds, false);
    if (v[index.Brace]) v[index.EarL] = Math.min(1, v[index.EarL] + flick);
    if (style.expression !== "Normal") {
      expression(style.expression);
    }
    v[index.EyeLOpen] = Math.min(v[index.EyeLOpen], blink);
    v[index.EyeROpen] = Math.min(v[index.EyeROpen], blink);
    const clip = active === "Twitch" && mirrored ? twitchR : clips[active];
    let pressure = 0;
    if (active !== "Idle") {
      if (active === "Pat") pressure = pat(elapsed);
      else if (clip.loop) clip.apply(elapsed);
      else clip.apply(Math.min(elapsed, clip.span));
      if (!clip.loop && elapsed >= clip.span && active !== "Transfer")
        active = "Idle";
    }
    const tracking =
      style.follow &&
      active !== "Sleep" &&
      active !== "Transfer" &&
      style.expression !== "Sleep";
    const speed = 1 - Math.exp(-seconds * 8);
    gaze.x += ((tracking ? aim.x : 0) - gaze.x) * speed;
    gaze.y += ((tracking ? aim.y : 0) - gaze.y) * speed;
    v[index.EyeBallX] = gaze.x * 0.83;
    v[index.EyeBallY] = gaze.y * 0.66;
    const follow = 1 - pressure * 0.5;
    v[index.AngleX] += gaze.x * 15 * follow;
    v[index.AngleY] += gaze.y * 10 * follow;
    v[index.AngleZ] -= gaze.x * 3 * follow;
    if (previous) {
      const weight = ease(elapsed / 0.14);
      if (weight === 1) previous = undefined;
      else
        for (let i = 0; i < v.length; i++)
          v[i] += (previous[i] - v[i]) * (1 - weight);
    }
    chains.advance(seconds);
  }
  return {
    peek,
    place(edge: WindowEdge | null) {
      peek.place(edge);
      active = "Idle";
      elapsed = 0;
      previous = undefined;
      chains.reset();
      gaze.x = gaze.y = 0;
    },
    play,
    step,
    get action() {
      return active;
    },
  };
}
