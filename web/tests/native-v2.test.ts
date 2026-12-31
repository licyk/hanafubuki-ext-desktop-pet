import { expect, test } from "bun:test";
import type { ExtensionApi } from "@hanafubuki/extension-sdk";
import { native } from "../src/app/native";
import { resourceUrl } from "../src/app/resources";

test("translates native input and snap to v2 control payloads", async () => {
  const calls: unknown[] = [];
  const api = {
    meta: { id: "desktop-pet" },
    windows: {
      getState: async () => ({ alwaysOnTop: true, inputRegion: true }),
      setInputRegion: async (...args: unknown[]) => { calls.push(args); },
      control: async (...args: unknown[]) => {
        calls.push(args);
        return { edge: "bottom", capabilities: { snap: true } };
      },
    },
  } as unknown as ExtensionApi;
  const control = native(api, "desktop", () => ({ width: 248, height: 344 }));
  expect(await control.getWindowState()).toEqual({ alwaysOnTop: true, inputRegion: true });
  await control.setWindowInputRegion([[5, 6, 12, 14]]);
  await control.setWindowInputRegion(null);
  expect(await control.setWindowSnap({ enabled: true, release: true })).toEqual({
    edge: "bottom", capabilities: { snap: true },
  });
  expect(calls).toEqual([
    ["desktop", { kind: "inputRegion", region: { width: 248, height: 344, rectangles: [[5, 6, 12, 14]] } }],
    ["desktop", { kind: "inputRegion", region: null }],
    ["desktop", { kind: "geometry", request: { kind: "snap", options: { enabled: true }, release: true } }],
  ]);
});

test("cross-window events reject unrelated extension source", async () => {
  let receiver: (payload: unknown, owner: string) => void = () => {};
  let disposed = false;
  const emitted: unknown[] = [], received: unknown[] = [];
  const api = {
    meta: { id: "desktop-pet" },
    events: {
      on: (topic: string, handler: typeof receiver) => {
        expect(topic).toBe("hana:desktop-status");
        receiver = handler;
        return { dispose() { disposed = true; } };
      },
      emit: async (...args: unknown[]) => { emitted.push(args); },
    },
  } as unknown as ExtensionApi;
  const control = native(api, "preferences");
  const stop = control.onFrameNotice((name, from) => received.push([name, from]));
  receiver({ name: "edge-held", source: "desktop" }, "unrelated");
  receiver({ name: "edge-held", source: "desktop" }, "desktop-pet");
  receiver({ name: 7 }, "desktop-pet");
  expect(received).toEqual([["edge-held", "desktop"]]);
  await control.notifyFrames("read-edge");
  expect(emitted).toEqual([["hana:desktop-status", { name: "read-edge", source: "preferences" }]]);
  stop();
  expect(disposed).toBe(true);
});

test("static resource URL follows host platform conventions", () => {
  expect(resourceUrl("windows", "runtime/purismcore.js")).toBe(
    "http://hfext.localhost/io.github.licyk.desktop-pet/runtime/purismcore.js",
  );
  expect(resourceUrl("linux", "runtime/purismcore.js")).toBe(
    "hfext://io.github.licyk.desktop-pet/runtime/purismcore.js",
  );
});
