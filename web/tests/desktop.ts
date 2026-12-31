import { computed, createApp, h, shallowRef, ref } from "vue";
import { actorPointer } from "../src/features/pet/reactions";
import { defaults, type Place } from "../src/shared/words";
import { useEdge, useEdgeSettings } from "../src/features/placement/useEdge";
import { geometry, reports, snapSettings, notices, outputs } from "./native-fixture";
import { useDesktop } from "../src/features/placement/useDesktop";
import * as native from "./native-fixture";
import { display, changes, regions, reject } from "./native-fixture";

const tick = () =>
  new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  );

function has(x: number, y: number) {
  return regions
    .at(-1)
    ?.some(([l, t, w, h]) => l <= x && x < l + w && t <= y && y < t + h);
}

function mount(place: Place = "floating") {
  const prefs = shallowRef({ ...defaults }),
    root = ref<HTMLElement>();
  const menu = ref(false);
  let api!: ReturnType<typeof useDesktop>;
  const el = document.body.appendChild(document.createElement("div"));
  const app = createApp({
    setup() {
      api = useDesktop({ prefs, placement: computed(() => place), native }, root);
      return () =>
        h(
          "main",
          {
            ref: root,
            style: "position:fixed;left:0;top:0;width:248px;height:344px",
          },
          [
            h("div", { class: "controls" }, [
              h("button", { style: "width:50px;height:24px" }, "drag"),
            ]),
            h("canvas", {
              style:
                "position:absolute;left:4px;top:36px;width:240px;height:302px",
            }),
            menu.value
              ? h("section", {
                  class: "menu",
                  style:
                    "position:absolute;top:30px;right:8px;width:220px;height:200px;transform:scale(.5)",
                })
              : null,
          ],
        );
    },
  });
  app.mount(el);
  return {
    api,
    prefs,
    menu,
    close() {
      app.unmount();
      el.remove();
    },
  };
}
export async function desktop() {
  const overlay = mount("instanceManagement");
  await tick();
  overlay.close();
  const embedded = changes.length + regions.length;
  const { api, prefs, menu, close } = mount();
  await tick();
  api.outline([[60, 90, 130, 30]]);
  const points = [has(5, 12), has(110, 135), has(70, 95), has(234, 210)];
  const initial = regions.length;
  api.outline([[60, 90, 130, 30]]);
  await tick();
  prefs.value = { ...prefs.value, bubbles: false };
  await tick();
  const repeats = regions.length - initial;
  menu.value = true;
  await tick();
  points.push(has(234, 210));
  menu.value = false;
  await tick();
  points.push(has(234, 210));
  prefs.value = { ...prefs.value, alwaysOnTop: false };
  await tick();
  const level = [...changes];
  reject.level = true;
  prefs.value = { ...prefs.value, alwaysOnTop: true };
  await tick();
  const refused = [api.tracking.value, ...api.warnings.value];
  reject.level = false;
  reject.area = true;
  api.outline([[10, 90, 130, 30]]);
  await tick();
  const failed = [
    api.tracking.value,
    prefs.value.clickThrough,
    regions.at(-1),
    ...api.warnings.value,
  ];
  prefs.value = { ...prefs.value, alwaysOnTop: false, clickThrough: false };
  await tick();
  reject.area = false;
  prefs.value = { ...prefs.value, clickThrough: true };
  await tick();
  const resumed = api.tracking.value && has(5, 12);
  close();
  const before = regions.length;
  api.outline([[10, 92, 130, 30]]);
  await tick();
  const stopped = regions.length === before && regions.at(-1) === null;
  display.alwaysOnTop = null;
  display.inputRegion = false;
  const other = mount();
  await tick();
  const unsupported = [...other.api.warnings.value];
  other.close();
  return {
    embedded,
    points,
    repeats,
    level,
    refused,
    failed,
    resumed,
    stopped,
    unsupported,
  };
}

export async function edges() {
  const prefs = shallowRef({ ...defaults });
  const placement = computed<Place>(() => "floating");
  const el = document.body.appendChild(document.createElement("div"));
  let floating!: ReturnType<typeof useEdge>,
    settings!: ReturnType<typeof useEdgeSettings>;
  const app = createApp({
    setup() {
      floating = useEdge({ prefs, placement, native });
      settings = useEdgeSettings(native);
      return () => h("div");
    },
  });
  const notice = (name: string, source: string) =>
    notices.forEach((send) => send(name, source));
  app.mount(el);
  await tick();
  geometry.edge = "bottom";
  reports.forEach((send) => send(geometry));
  notice(outputs.at(-1)!, "desktop");
  const held = [settings.held.value, floating.edge.value];
  await settings.release();
  const request = outputs.at(-1)!;
  notice(request, "unrelated");
  const ignored = snapSettings.length;
  geometry.edge = null;
  notice(request, "preferences");
  await tick();
  notice(outputs.at(-1)!, "desktop");
  const released = [settings.held.value, floating.edge.value];
  prefs.value = { ...prefs.value, peek: false };
  await tick();
  geometry.capabilities.snap = false;
  prefs.value = { ...prefs.value, peek: true };
  await tick();
  const warning = floating.warning.value;
  app.unmount();
  el.remove();
  return {
    held,
    released,
    ignored,
    settings: snapSettings,
    warning,
    listeners: notices.size + reports.size,
  };
}

export function pointerGestures() {
  const place = ref<Place>("main");
  const drags: string[] = [];
  const pointer = actorPointer({
    placement: computed(() => place.value),
    drag: async (button = "primary") => {
      drags.push(button);
      return true;
    },
  });
  const canvas = document.createElement("canvas");
  canvas.addEventListener("mousedown", pointer.mouse);
  const press = (button: number) =>
    canvas.dispatchEvent(
      new MouseEvent("mousedown", { button, cancelable: true }),
    );
  const main = press(1);
  place.value = "instanceManagement";
  const management = press(1);
  place.value = "floating";
  const right = press(2);
  const left = press(0);
  const middle = press(1);
  const tap = pointer.end(
    new PointerEvent("pointerup", { pointerType: "mouse", button: 1 }),
  );
  press(0);
  const nextTap = pointer.end(
    new PointerEvent("pointerup", { pointerType: "mouse" }),
  );
  return { main, management, right, left, middle, drags, tap, nextTap };
}
