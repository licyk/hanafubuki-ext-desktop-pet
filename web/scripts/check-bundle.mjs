import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseAst } from "rollup/parseAst";
import * as vue from "vue";

const js = await readFile("../dist/index.js", "utf8");
const ast = parseAst(js);
assert(!ast.body.some(node => node.type === "ImportDeclaration"),
  "Production ESM must not contain unresolved host module imports");
assert(ast.body.some(node => node.type === "ExportNamedDeclaration" &&
  node.specifiers.some(spec => spec.exported.name === "default")) ||
  ast.body.some(node => node.type === "ExportDefaultDeclaration"));
assert(js.includes("globalThis.__hanafubukiRuntime"),
  "Use the shared host runtime rather than bundling another Vue");
const stub = vue.defineComponent({ setup: () => () => null });
globalThis.__hanafubukiRuntime = {
  vue, ui: Object.fromEntries(["BaseDropdown", "BaseSwitch", "InfoBar", "SettingsGroup",
    "SettingsRow", "SettingsSwitch", "StatusBadge"].map(name => [name, stub])),
};
globalThis.document = { documentElement: { lang: "en" } };
globalThis.window = { location: { hash: "#/" } };
globalThis.MutationObserver = class { observe() {} disconnect() {} };
const { default: extension } = await import(new URL("../../dist/index.js", import.meta.url));
function fixture(windowLabel, isExtensionWindow, location = "floating") {
  const registrations = [], slots = [], opened = [], closed = [], disposers = [];
  const api = {
    meta: { windowLabel, isExtensionWindow },
    contribute: {
      window: value => { registrations.push(value); return { dispose() {} }; },
      slot: value => { slots.push(value); return { dispose() {} }; },
    },
    onDispose: fn => { disposers.push(fn); return { dispose() {} }; },
    settings: { get: async () => ({ location, alwaysOnTop: false }) },
    windows: {
      open: async options => { opened.push(options); return "fixture"; },
      close: async id => { closed.push(id); },
    },
    logger: { warn() {} },
  };
  return { api, registrations, slots, opened, closed, disposers };
}
const main = fixture("main", false);
await extension.activate(main.api);
assert.equal(main.registrations.length, 1);
assert.equal(main.registrations[0].id, "desktop");
assert.deepEqual(main.slots.map(slot => slot.slot), ["settings:sections", "shell:overlay"]);
assert.deepEqual(main.opened, [{ id: "desktop", title: "Hana", width: 248, height: 344,
  frameless: true, transparent: true, alwaysOnTop: false, skipTaskbar: true, resizable: false }]);
for (const dispose of main.disposers.reverse()) await dispose();
assert.deepEqual(main.closed, ["desktop"]);
const detached = fixture("shell-surface:instanceManagement", false);
await extension.activate(detached.api);
assert.deepEqual(detached.slots.map(slot => slot.slot), ["settings:sections", "shell:overlay"]);
assert.equal(detached.opened.length, 0);
for (const dispose of detached.disposers.reverse()) await dispose();
assert.equal(detached.closed.length, 0);
const child = fixture("ext-win-io-github-licyk-desktop-pet-desktop", true);
await extension.activate(child.api);
assert.equal(child.registrations.length, 1);
assert.equal(child.registrations[0].component, main.registrations[0].component);
assert.equal(child.opened.length, 0);
assert.equal(child.slots.length, 0);
assert.equal(child.disposers.length, 0);
console.log("Production ESM loads with host Vue; main/detached/child registration and ownership verified");
