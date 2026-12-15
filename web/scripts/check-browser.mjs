import assert from "node:assert/strict";
import { chromium } from "playwright";
import { build } from "vite";

const output = await build({
  configFile: false,
  assetsInclude: ["**/*.moc3"],
  build: {
    lib: {
      entry: "tests/browser.ts",
      name: "rendererChecks",
      formats: ["iife"],
    },
    write: false,
  },
});
const chunk = (Array.isArray(output) ? output[0] : output).output.find(
  (file) => file.isEntry,
);
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  await page.context().setOffline(true);
  await page.addScriptTag({ path: "../runtime/purismcore.js" });
  await page.addScriptTag({ content: chunk.code });
  for (const software of [false, true]) {
    const results = await page.evaluate(
      (software) =>
        Promise.race([
          window.rendererChecks.exercise(software),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error("renderer timed out")), 15000),
          ),
        ]),
      software,
    );
    assert.equal(results.length, software ? 1 : 2);
    for (const result of results) {
      console.log(software ? "Canvas" : "WebGL", result);
      assert.equal(result.corner, 0);
      assert.ok(result.rectangles > 1 && result.rectangles < 2000);
      assert.ok(result.missing < result.pixels * 0.005);
      assert.ok(result.pixels > 15000);
      assert.deepEqual(result.targets, [
        "Body",
        "EarL",
        "EarR",
        "Hand",
        "Head",
        "Tail",
      ]);
    }
  }
} finally {
  await browser.close();
}
