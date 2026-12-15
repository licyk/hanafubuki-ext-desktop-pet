import type { Action, Face } from "../../live2d/motion";
import type { Word } from "../../shared/words";

export const reactions = {
  Head: { clip: "Pat", line: "purr", face: "Smile" },
  EarL: { clip: "Twitch", line: "listen", face: "Surprise" },
  EarR: { clip: "Twitch", line: "listen", face: "Surprise" },
  Hand: { clip: "Greeting", line: "hello", face: "Smile" },
  Body: { clip: "Greeting", line: "hello", face: "Smile" },
  Tail: { clip: "Happy", line: "yay", face: "Surprise" },
} satisfies Record<string, { clip: Action; line: Word; face: Face }>;
export type Target = keyof typeof reactions;
export const actions = [
  { target: "Head", icon: "hand", title: "pat" },
  { target: "EarL", icon: "ear", title: "twitch" },
  { target: "Hand", icon: "hand-heart", title: "greet" },
  { target: "Tail", icon: "heart", title: "happy" },
] as const;

export function tap() {
  let start: { id: number; x: number; y: number } | null = null;
  let last = -Infinity;
  function move(e: PointerEvent) {
    if (
      start &&
      start.id === e.pointerId &&
      Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6
    )
      start = null;
  }
  return {
    start(e: PointerEvent) {
      if (e.button !== 0 || !e.isPrimary) return;
      start = { id: e.pointerId, x: e.clientX, y: e.clientY };
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    },
    move,
    cancel() {
      start = null;
    },
    end(e: PointerEvent) {
      move(e);
      if (!start || start.id !== e.pointerId) return false;
      start = null;
      if (e.timeStamp - last < 300) return false;
      last = e.timeStamp;
      return true;
    },
  };
}
