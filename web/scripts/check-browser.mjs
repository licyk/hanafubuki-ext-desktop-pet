import { resolve } from "node:path";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { build } from "vite";

const output = await build({
  configFile: false,
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  resolve: {
    alias: { "@hanafubuki/extension-sdk/frame": resolve("tests/frame.ts") },
  },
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
  page.on("pageerror", (error) => {
    throw error;
  });
  await page.context().setOffline(true);
  await page.addScriptTag({ path: "../runtime/purismcore.js" });
  await page.addScriptTag({ content: chunk.code });
  assert.deepEqual(
    await page.evaluate(() => window.rendererChecks.pointerGestures()),
    {
      main: true,
      management: true,
      right: true,
      left: true,
      middle: false,
      drags: ["middle"],
      tap: false,
      nextTap: true,
    },
  );
  const desktop = await page.evaluate(() => window.rendererChecks.desktop());
  assert.deepEqual(desktop, {
    embedded: 0,
    points: [true, true, false, false, true, false],
    repeats: 0,
    level: [false],
    refused: [true, "topFailed"],
    failed: [false, true, null, "topFailed", "inputFailed"],
    resumed: true,
    stopped: true,
    unsupported: ["topUnsupported", "inputUnsupported"],
  });
  assert.deepEqual(await page.evaluate(() => window.rendererChecks.edges()), {
    held: [true, "bottom"],
    released: [false, null],
    ignored: 1,
    settings: [
      { enabled: true, release: false },
      { enabled: true, release: true },
      { enabled: false, release: false },
      { enabled: true, release: false },
    ],
    warning: "peekUnsupported",
    listeners: 0,
  });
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
