import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseAst } from "rollup/parseAst";

const js = await readFile("../dist/index.js", "utf8");
const ast = parseAst(js);
assert(!ast.body.some(node => node.type === "ImportDeclaration"),
  "Production ESM must not contain unresolved host module imports");
assert(ast.body.some(node => node.type === "ExportNamedDeclaration" &&
  node.specifiers.some(spec => spec.exported.name === "default")) ||
  ast.body.some(node => node.type === "ExportDefaultDeclaration"));
assert(js.includes("globalThis.__hanafubukiRuntime"),
  "Use the shared host runtime rather than bundling another Vue");
console.log("Production ESM entrypoint verified");
