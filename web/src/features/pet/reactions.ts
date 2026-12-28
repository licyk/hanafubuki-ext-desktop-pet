import type { Session } from "../../app/session";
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

export function actorPointer({
  placement,
  drag,
}: Pick<Session, "placement" | "drag">) {
  let start: { id: number | null; x: number; y: number } | null = null;
  const identity = (e: PointerEvent) =>
    e.pointerType === "mouse" ? null : e.pointerId;
  let last = -Infinity;
  function move(e: PointerEvent) {
    if (
      start &&
      start.id === identity(e) &&
      Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6
    )
      start = null;
  }
  return {
    start(e: PointerEvent) {
      if (e.button !== 0 || !e.isPrimary) return;
      start = { id: identity(e), x: e.clientX, y: e.clientY };
      if (e.pointerType !== "mouse") e.preventDefault();
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    },
    // WebKitGTK may miss the first mouse pointerdown after an OS drag.
    mouse(e: MouseEvent) {
      if (e.button === 0) start = { id: null, x: e.clientX, y: e.clientY };
      if (e.button === 1 && placement.value === "floating") {
        e.preventDefault();
        start = null;
        void drag("middle");
      }
    },
    move,
    cancel() {
      start = null;
    },
    end(e: PointerEvent) {
      move(e);
      if (!start || start.id !== identity(e)) return false;
      start = null;
      if (e.timeStamp - last < 300) return false;
      last = e.timeStamp;
      return true;
    },
  };
}
