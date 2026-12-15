import type { WindowEdge } from "@hanafubuki/extension-sdk/frame";
import type { Meshes } from "./core";

const clips = {
  left: "PeekLeft",
  right: "PeekRight",
  top: "PeekTop",
  bottom: "PeekBottom",
} as const;
type Curve = { span: number; apply(t: number): void };

// The entry clip holds the paws against a fixed edge. Play the second
// timeline in either direction from its current time, including on re-entry.
export function peeking(motions: Record<string, Curve>) {
  const reach = motions.PeekCloser;
  let pose: Curve | undefined;
  let entry = 0,
    extra = 0,
    grace = 0;
  let near = false,
    menu = false;
  function reset() {
    entry = extra = grace = 0;
    near = false;
  }
  return {
    place(edge: WindowEdge | null) {
      pose = edge ? motions[clips[edge]] : undefined;
      reset();
    },
    menu(open: boolean) {
      menu = open;
      if (!open) {
        near = false;
        grace = 0.28;
      }
    },
    hover(value: boolean) {
      if (menu || !pose || near === value) return;
      near = value;
      grace = value ? 0 : 0.28;
    },
    get moving() {
      return (
        !!pose &&
        (entry < pose.span ||
          (!menu && (near ? extra < reach.span : extra > 0)))
      );
    },
    step(seconds: number, still: boolean) {
      if (!pose) return;
      if (still) {
        reset();
        entry = pose.span;
      } else if (!menu) {
        if (entry < pose.span) entry = Math.min(pose.span, entry + seconds);
        else if (near) extra = Math.min(reach.span, extra + seconds);
        else if (grace > 0) grace -= seconds;
        else extra = Math.max(0, extra - seconds);
      }
      pose.apply(entry);
      if (extra > 0) reach.apply(extra);
    },
  };
}

// Use the displayed eye line as the cat's own horizontal axis. A pointer
// below her face is above her eyes in the upside-down pose.
export function eyeLine(mesh: Meshes) {
  const eyes = ["LashesL", "LashesR"].map(
    (id) => mesh.vertexPositions[mesh.ids.indexOf(id)],
  );
  function center(points: Float32Array, k: number) {
    let sum = 0;
    for (let i = k; i < points.length; i += 2) sum += points[i];
    return (2 * sum) / points.length;
  }
  return (x: number, y: number) => {
    const left = center(eyes[0], 0),
      top = center(eyes[0], 1);
    const dx = center(eyes[1], 0) - left,
      dy = center(eyes[1], 1) - top;
    const length = Math.hypot(dx, dy) || 1;
    const scale = 1 / (length * 0.27);
    const rx = x - left - dx * 0.5,
      ry = y - top - dy * 0.5;
    const clamp = (n: number) => Math.max(-1, Math.min(1, n));
    return {
      x: clamp((rx * dx + ry * dy) * scale),
      y: clamp((ry * dx - rx * dy) * scale),
    };
  };
}
