# Hana · Desktop pet for Hanafubuki

English · [简体中文](README.zh-CN.md)

Hana is a Live2D companion who blinks, waves, twitches her ears and takes naps when things get quiet. She can keep you company in Hanafubuki or float on your desktop.

![Hana character study](art/concept/hana.png)

## Getting started

1. Use Hanafubuki 0.5.0 or newer (Extension System v2). Version 0.2.0 is a breaking migration and does not support 0.4.x. Download the extension ZIP from [Releases](https://github.com/licyk/hanafubuki-ext-desktop-pet/releases/latest), then install and enable it in the extension manager. The source archives are for development.
2. Hana starts in the lower-right corner of the home screen. Tap her head, ears, hand or tail, or focus her and press Enter. You can also choose a reaction from her menu.
3. Hover above Hana to reveal the controls. When she hangs from the top edge, look below her instead. The controls hide when the pointer leaves. Drag the grip to move her. In the floating desktop window, you can also hold the middle mouse button over the Live2D canvas and drag. Use the menu to switch between home, the instance manager and a floating desktop window. Close the destination to return home.
4. Open settings to reset her position, preview sizes, adjust pointer tracking, naps and speech bubbles, or pause animation. Turn off "Hide controls until hovered" to keep the grip, menu and close button visible at all times. Tracking works only within Hana’s area. Reduced motion in the system or extension keeps expressions, bubbles and the menu available.

The native Vue extension runs offline with the bundled MOC3 model, textures, motions, expressions and physics. It needs no Python backend, network connection or global pointer access. Transparent desktop windows require a compositor. If WebGL is unavailable, software rendering may run at a lower frame rate.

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
bun run check:bundle
cd ..
python -m pip install jsonschema
python scripts/package.py
python scripts/verify_release.py
```

The browser test runs the real offline pipeline in Chromium, checks the transparent canvas and six hit targets, recovers a lost WebGL context and also exercises software rendering. A Linux machine without browser libraries may need Playwright's `install --with-deps chromium`.

The installer reads `release/io.github.licyk.desktop-pet-0.2.0.zip`. The update source is `release/latest.json`. The native Vue entry `dist/index.js` and stylesheet `dist/style.css` share the host Vue runtime; model data stays bundled offline and PurismCore is loaded via the host extension asset scheme. Git ignores generated `dist/` and `release/`. Pushing a matching version tag triggers the verification and publication workflow; workflow dispatch verifies without publishing. Before using a development link or packaging a fresh checkout, run `npm ci` and `bun run build` in `web/`. Rebuild after changing the frontend or model. See [the artwork and animation sources](art/README.md) for editing the puppet.

## Credits and license

The extension code and original layered puppet are distributed under [GPL-3.0-only](LICENSE). The [concept study and prompt](art/concept/README.md) document the reference artwork. The bundled WebAssembly runtime [PurismCore 1.1.0](https://github.com/SakuraMotion/PurismCore) has its own [MIT license](runtime/LICENSE). No Cubism Editor, proprietary Cubism Core or third-party character model is included.
