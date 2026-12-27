# Hana · Desktop pet for Hanafubuki

English · [简体中文](README.zh-CN.md)

Hana is a Live2D companion who blinks, waves, twitches her ears and takes naps when things get quiet. She can keep you company in Hanafubuki or float on your desktop.

![Hana character study](art/concept/hana.png)

## Getting started

1. Use Hanafubuki 0.4.55 or a newer 0.4.x release. Download the extension ZIP from [Releases](https://github.com/licyk/hanafubuki-ext-desktop-pet/releases/latest), then install and enable it in the extension manager. The source archives are for development.
2. Hana starts in the lower-right corner of the home screen. Tap her head, ears, hand or tail, or focus her and press Enter. You can also choose a reaction from her menu.
3. Hover above Hana to reveal the controls. When she hangs from the top edge, look below her instead. The controls hide when the pointer leaves. Drag the grip to move her. Use the menu to switch between home, the instance manager and a floating desktop window. Close the destination to return home.
4. Open settings to reset her position, preview sizes, adjust pointer tracking, naps and speech bubbles, or pause animation. Tracking works only within Hana’s area. Reduced motion in the system or extension keeps expressions, bubbles and the menu available.

The sandboxed frame runs offline with the bundled MOC3 model, textures, motions, expressions and physics. It needs no Python backend, network connection or global pointer access. Transparent desktop windows require a compositor. If WebGL is unavailable, software rendering may run at a lower frame rate.

## Performance baseline

This comparison isolates the current frame’s optional click-through input-region updates. It is not a native-window benchmark.

Ubuntu 24.04.4 on an AMD Ryzen 9 5900X (12 cores / 24 threads), Playwright Chromium 153.0.8010.12. The WebGL path used Chromium’s SwiftShader renderer; the fallback forced WebGL unavailable and used Canvas 2D. The 248 × 344 page ran in a sandboxed iframe. Each state was sampled for 5 seconds in three runs. “Active” sends synthetic pointer and keyboard input; the idle sample starts after the page settles. Values are the mean of those runs.

| Renderer | Load | Chromium CPU off → on¹ | Draws/s off → on | JS draw p95 ms off → on² | Host calls/s when on³ |
| --- | --- | ---: | ---: | ---: | ---: |
| WebGL / SwiftShader | Idle | 69.2% → 72.0% | 12.0 → 12.0 | 0.33 → 4.40 | 5.99 |
| WebGL / SwiftShader | Active | 165.2% → 171.7% | 29.9 → 30.0 | 0.30 → 4.67 | 15.18 |
| Canvas 2D | Idle | 13.7% → 14.9% | 8.1 → 8.1 | 15.13 → 15.80 | 4.06 |
| Canvas 2D | Active | 29.0% → 27.4% | 18.0 → 18.0 | 15.27 → 15.93 | 12.18 |

“Off” and “on” mean click-through disabled and enabled. ¹ CPU is the summed Chromium process-tree time; 100% is one logical CPU core. ² JS draw time measures the instrumented canvas calls during a painted frame, not GPU completion or compositor presentation. ³ The test bridge counts input-region messages and does not measure native host latency. This harness does not measure Tauri, the operating-system compositor, a physical GPU, multi-display behavior or interaction with another application. Treat the figures as a repeatable browser-side comparison, not as native performance claims.

## Build

The checked-in `model/` is sufficient to build and test the extension. Use Node.js 22.12+ or 24, npm, Bun and Python 3.11+.

```sh
cd web
npm ci
bun run check
bun run test
node node_modules/playwright/cli.js install chromium
bun run test:browser
bun run build
cd ..
python scripts/package.py
```

The browser test runs the real offline pipeline in Chromium, checks the transparent canvas and six hit targets, recovers a lost WebGL context and also exercises software rendering. A Linux machine without browser libraries may need Playwright's `install --with-deps chromium`.

The installer reads `dist/io.github.licyk.desktop-pet-0.1.2.zip`. The update source is `dist/latest.json`. The two pages share a single bundle with embedded model assets. Git ignores the generated `ui/` directory. Before using a development link or packaging a fresh checkout, run `npm ci` and `bun run build` in `web/`. Rebuild after changing the frontend or model. See [the artwork and animation sources](art/README.md) for editing the puppet.

## Credits and license

The extension code and original layered puppet are distributed under [GPL-3.0-only](LICENSE). The [concept study and prompt](art/concept/README.md) document the reference artwork. The bundled WebAssembly runtime [PurismCore 1.1.0](https://github.com/SakuraMotion/PurismCore) has its own [MIT license](runtime/LICENSE). No Cubism Editor, proprietary Cubism Core or third-party character model is included.
