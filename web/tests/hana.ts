import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { openModel, type Core } from "../src/live2d/core";
import def from "../../model/Hana.model3.json";

const core = runInNewContext(
  readFileSync("../runtime/purismcore.js", "utf8") + "\nPurismCore;",
  {
    window: {},
    self: {},
    console,
    TextEncoder,
    TextDecoder,
    performance,
    queueMicrotask,
    setTimeout,
    clearTimeout,
    atob,
    btoa,
    WebAssembly,
    ArrayBuffer,
    Uint8Array,
    Int32Array,
    Float32Array,
  },
) as Core;

export function hana() {
  const bytes = Uint8Array.from(
    readFileSync("../model/" + def.FileReferences.Moc),
  );
  return openModel(core, bytes.buffer);
}
