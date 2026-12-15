import type { WindowEdge } from "@hanafubuki/extension-sdk/frame";
import { eyeLine } from "./peek";
import { openModel } from "./core";
import { coverageMap, hitTest } from "./hit";
import { silhouette, type Rectangle } from "./silhouette";
import { projection, type Projection } from "./projection";
import { renderer, webgl } from "./renderer";
import { software } from "./software";
import { bytes, scene } from "./assets";
import { animation, type Action, type Direction, type Face } from "./motion";
import type { Appearance } from "../shared/words";

export interface StageEvents {
  lost: () => void;
  restored: () => void;
  failure: (reason: unknown) => void;
}
export type Stage = ReturnType<typeof createStage>;

export function createStage(
  canvas: HTMLCanvasElement,
  images: HTMLImageElement[],
  prefs: Appearance,
  events: StageEvents,
  preview = false,
) {
  if (!window.PurismCore) throw Error("Purism Core");
  const live = openModel(window.PurismCore, bytes());
  try {
    const { model } = live;
    const actor = animation(model.parameters, scene);
    let edge: WindowEdge | null = null;
    const aim = eyeLine(model.drawables);
    const opaque = preview ? [] : images.map(coverageMap);
    const hit = preview
      ? null
      : hitTest(model.drawables, scene.hitAreas, opaque);
    let outline: ReturnType<typeof silhouette> | undefined;
    let report: ((rectangles: Rectangle[]) => void) | undefined;
    let cssWidth = 0,
      cssHeight = 0,
      nextRegion = 0;
    const gl = webgl(canvas);
    model.update();
    const draw = () =>
      gl ? renderer(gl, model, images) : software(canvas, model, images);
    let painter: ReturnType<typeof draw> | undefined = draw();
    let view: Projection;
    let ratio = 1,
      ready = false,
      hidden = false,
      stopped = false;
    let timer = 0,
      next = 0,
      last = 0;
    let lastEvent = performance.now();
    let target: Direction = { x: 0, y: 0 };
    let reaction: Face | undefined;
    const still = () => preview || prefs.reduced || prefs.paused;
    function wake() {
      if (timer || stopped || hidden || document.hidden || !painter || !ready)
        return;
      timer = requestAnimationFrame(frame);
    }
    function pause() {
      if (timer) cancelAnimationFrame(timer);
      timer = 0;
      last = next = 0;
    }
    function frame(time: number) {
      timer = 0;
      const idleFor = time - lastEvent;
      const relaxed =
        idleFor > 3500 && (actor.action === "Sleep" || actor.action === "Idle");
      const fps = relaxed ? (gl ? 12 : 8) : gl ? 30 : 18;
      const elapsed = last ? time - last : 0;
      const interval = 1000 / fps;
      if (!still() && next > time + 0.75 && elapsed < interval) {
        wake();
        return;
      }
      last = time;
      next = Math.max(
        time + interval / 2,
        Math.min(time, next || time) + interval,
      );
      try {
        if (
          !still() &&
          prefs.doze &&
          actor.action === "Idle" &&
          idleFor > 90_000
        )
          actor.play("Sleep");
        const style = still()
          ? { ...prefs, paused: true, expression: reaction ?? prefs.expression }
          : prefs;
        const spring =
          actor.peek.moving ||
          actor.action === "Land" ||
          actor.action === "Happy" ||
          actor.action === "Transfer";
        actor.step(Math.min(elapsed / 1000, 0.14), style, target);
        model.update();
        // Give the native shape one display tick to include the next pose
        // before drawing a leap. The same timer is cancelled on hide or loss.
        if (report && spring && !still()) {
          outline ??= silhouette(model.drawables, opaque);
          report(outline(view, cssWidth, cssHeight, undefined, 2, true));
          nextRegion = 0;
          timer = requestAnimationFrame(present);
          return;
        }
        const pixels = painter?.render(view);
        if (report && (time >= nextRegion || still())) {
          outline ??= silhouette(model.drawables, opaque);
          report(
            outline(
              view,
              cssWidth,
              cssHeight,
              pixels,
              still() || relaxed ? 1 : 2,
            ),
          );
          nextRegion = time + (relaxed ? 160 : 60);
        }
      } catch (error) {
        pause();
        events.failure(error);
        return;
      }
      if (!still()) wake();
    }
    function present() {
      timer = 0;
      try {
        painter?.render(view);
      } catch (error) {
        events.failure(error);
        return;
      }
      wake();
    }
    function visibility() {
      pause();
      wake();
    }
    function reset() {
      nextRegion = 0;
      view = projection(
        model.canvasinfo,
        canvas.width,
        canvas.height,
        prefs.size,
        edge,
      );
      visibility();
    }
    function resize(dpr: number) {
      ratio = dpr;
      const width = canvas.clientWidth,
        height = canvas.clientHeight;
      if (!width || !height) {
        ready = false;
        pause();
        report?.([]);
        return;
      }
      const scale = gl ? dpr : Math.min(dpr, 1.5);
      const w = Math.round(width * scale),
        h = Math.round(height * scale);
      if (
        !ready ||
        canvas.width !== w ||
        canvas.height !== h ||
        width !== cssWidth ||
        height !== cssHeight
      ) {
        cssWidth = width;
        cssHeight = height;
        canvas.width = w;
        canvas.height = h;
        ready = true;
        reset();
      }
    }
    const observer = new ResizeObserver(() => resize(ratio));
    observer.observe(canvas);
    const visible = new IntersectionObserver((entries) => {
      hidden = !entries[0].isIntersecting;
      visibility();
    });
    visible.observe(canvas);
    function disconnected(event: Event) {
      event.preventDefault();
      // Old handles are invalid once the context is restored.
      painter?.dispose();
      painter = undefined;
      pause();
      report?.([]);
      nextRegion = 0;
      events.lost();
    }
    function restored() {
      try {
        painter = draw();
        events.restored();
        wake();
      } catch (error) {
        events.failure(error);
      }
    }
    canvas.addEventListener("webglcontextlost", disconnected);
    canvas.addEventListener("webglcontextrestored", restored);
    document.addEventListener("visibilitychange", visibility);

    function local(x: number, y: number) {
      const rect = canvas.getBoundingClientRect();
      return view.unproject(
        ((x - rect.left) * canvas.width) / rect.width,
        ((y - rect.top) * canvas.height) / rect.height,
      );
    }
    return {
      resize,
      place(value: WindowEdge | null) {
        if (edge === value) return;
        edge = value;
        actor.place(edge);
        outline = undefined;
        target = { x: 0, y: 0 };
        lastEvent = performance.now();
        if (ready) reset();
      },
      menu(open: boolean) {
        actor.peek.menu(open);
        if (edge && !still()) lastEvent = performance.now();
      },
      track(listener?: (rectangles: Rectangle[]) => void) {
        if (preview) return;
        report = listener;
        nextRegion = 0;
        if (listener) wake();
        else outline = undefined;
      },
      change(value: Appearance) {
        const wasStill = still();
        prefs = value;
        reaction = undefined;
        if (wasStill || (!prefs.doze && actor.action === "Sleep"))
          actor.play("Idle");
        lastEvent = performance.now();
        reset();
      },
      get sleeping() {
        return actor.action === "Sleep";
      },
      play(name: Action, right = false, face?: Face) {
        lastEvent = performance.now();
        if (still()) {
          reaction = face;
          wake();
          return 0;
        }
        const duration = actor.play(name, right);
        wake();
        return duration;
      },
      point(x: number, y: number) {
        if (!ready || !hit) return null;
        return hit(...local(x, y));
      },
      look(x: number, y: number) {
        if (still() || !ready) return;
        if (edge) {
          const point = local(x, y);
          const near = !!hit?.(...point);
          actor.peek.hover(near);
          if (!near) {
            target = { x: 0, y: 0 };
            return;
          }
          lastEvent = performance.now();
          if (actor.action === "Sleep") actor.play("Idle");
          if (prefs.follow) target = aim(...point);
          return;
        }
        lastEvent = performance.now();
        if (actor.action === "Sleep") actor.play("Idle");
        if (!prefs.follow) return;
        const rect = canvas.getBoundingClientRect();
        const clamp = (v: number) => Math.max(-1, Math.min(1, v));
        target = {
          x: clamp(((x - rect.left) / rect.width) * 2 - 1),
          y: clamp((0.42 - (y - rect.top) / rect.height) * 2),
        };
      },
      center() {
        actor.peek.hover(false);
        target = { x: 0, y: 0 };
      },
      dispose() {
        stopped = true;
        pause();
        report = undefined;
        outline = undefined;
        observer.disconnect();
        visible.disconnect();
        canvas.removeEventListener("webglcontextlost", disconnected);
        canvas.removeEventListener("webglcontextrestored", restored);
        document.removeEventListener("visibilitychange", visibility);
        painter?.dispose();
        live.release();
      },
    };
  } catch (error) {
    live.release();
    throw error;
  }
}
