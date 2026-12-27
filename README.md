# 小花 · Hana

给 Hanafubuki 的 Live2D 桌宠。小花会眨眼、挥手、动耳朵，安静一会儿还会打盹。她可以跟你一起看实例，也可以留在桌面上。

![小花的角色设定图](art/concept/hana.png)

## 使用

1. 使用 Hanafubuki 0.4.55 或更新的 0.4.x 版本。从 [Releases](https://github.com/licyk/hanafubuki-ext-desktop-pet/releases/latest) 下载以 `.zip` 结尾的扩展包，在应用的扩展管理中安装并启用。源代码压缩包用于开发。
2. 小花默认出现在主界面右下方。点头部、耳朵、手或尾巴，或者用键盘聚焦小花后按 Enter。打开菜单也能选择摸头、动耳朵、挥手和开心。
3. 将鼠标移到操作栏可显示按钮，移开后自动隐藏。操作栏通常在上方，吸附到屏幕顶部时在下方。拖动手柄调整位置。在菜单里选择主界面、实例管理或桌面悬浮窗。关闭目标窗口即可让小花回家。如果位置不便操作，可在设置页重置。
4. 在设置里预览大小，开关指针跟随、自动打盹、对话气泡和动作。指针跟随仅在小花的区域内生效。开启系统或扩展的减少动态效果后，保留表情、气泡及可点击的菜单。

动画使用打包的 MOC3 模型、纹理、动作、表情和物理参数，全程离线。无需 Python 后端、网络或全局鼠标权限。透明合成需要操作系统及窗口管理器支持。WebGL 不可用时使用软件渲染，帧率可能降低。

## Getting started

Install the extension ZIP from [Releases](https://github.com/licyk/hanafubuki-ext-desktop-pet/releases/latest) in Hanafubuki 0.4.55 or a newer 0.4.x and enable it. Touch Hana’s ears, head, hand or tail, press Enter while she has focus, or use her menu. Hover over the controls to reveal them. They hide when the pointer leaves. Look above Hana, or below her when she hangs from the top edge. Drag the grip to move her. The menu switches between home, the instance manager and a floating desktop window. Close the destination to return home.

Open Hana’s settings to recover the position, preview different sizes, adjust local pointer tracking, speech bubbles or naps, pause, or reduce motion. System reduced motion is respected. The model runs offline in the sandboxed frame. Transparent desktop windows need a compositor. A software renderer is available when WebGL is unavailable.

## 性能基线 · Performance baseline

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

The installer reads `dist/io.github.licyk.desktop-pet-0.1.1.zip`. The update source is `dist/latest.json`. The two pages share a single bundle with embedded model assets. Development links also use the built `ui/`. See [the artwork and animation sources](art/README.md) for editing the puppet.

## Credits and license

The extension code and original layered puppet are distributed under [GPL-3.0-only](LICENSE). The [concept study and prompt](art/concept/README.md) document the reference artwork. The bundled WebAssembly runtime [PurismCore 1.1.0](https://github.com/SakuraMotion/PurismCore) has its own [MIT license](runtime/LICENSE). No Cubism Editor, proprietary Cubism Core or third-party character model is included.
