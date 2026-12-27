# 小花 · Hanafubuki 桌宠

[English](README.md) · 简体中文

给 Hanafubuki 的 Live2D 桌宠。小花会眨眼、挥手、动耳朵，安静一会儿还会打盹。她可以跟你一起看实例，也可以留在桌面上。

![小花的角色设定图](art/concept/hana.png)

## 使用

1. 使用 Hanafubuki 0.4.55 或更新的 0.4.x 版本。从 [Releases](https://github.com/licyk/hanafubuki-ext-desktop-pet/releases/latest) 下载以 `.zip` 结尾的扩展包，在应用的扩展管理中安装并启用。源代码压缩包用于开发。
2. 小花默认出现在主界面右下方。点头部、耳朵、手或尾巴，或者用键盘聚焦小花后按 Enter。打开菜单也能选择摸头、动耳朵、挥手和开心。
3. 将鼠标移到操作栏可显示按钮，移开后自动隐藏。操作栏通常在上方，吸附到屏幕顶部时在下方。拖动手柄调整位置。在菜单里选择主界面、实例管理或桌面悬浮窗。关闭目标窗口即可让小花回家。如果位置不便操作，可在设置页重置。
4. 在设置里预览大小，开关指针跟随、自动打盹、对话气泡和动作。指针跟随仅在小花的区域内生效。开启系统或扩展的减少动态效果后，保留表情、气泡及可点击的菜单。

动画使用打包的 MOC3 模型、纹理、动作、表情和物理参数，全程离线。无需 Python 后端、网络或全局鼠标权限。透明合成需要操作系统及窗口管理器支持。WebGL 不可用时使用软件渲染，帧率可能降低。

## 性能基线

这组测试比较了关闭和开启透明区域鼠标穿透时，更新窗口输入区域给浏览器带来的开销。

测试环境为 Ubuntu 24.04.4、AMD Ryzen 9 5900X（12 核 24 线程）和 Playwright Chromium 153.0.8010.12。WebGL 使用 Chromium 的 SwiftShader 渲染器。禁用 WebGL 后，改用 Canvas 2D。页面尺寸为 248 × 344，运行在沙盒 iframe 中。空闲时等页面稳定后开始采样，交互时模拟鼠标和键盘输入。每种状态测试三次，每次采样 5 秒，表中为三次的平均值。

| 渲染器 | 状态 | Chromium CPU 使用率¹ | 每秒绘制次数 | JS 绘制耗时 p95（毫秒）² | 开启后每秒宿主调用次数³ |
| --- | --- | ---: | ---: | ---: | ---: |
| WebGL / SwiftShader | 空闲 | 69.2% → 72.0% | 12.0 → 12.0 | 0.33 → 4.40 | 5.99 |
| WebGL / SwiftShader | 交互 | 165.2% → 171.7% | 29.9 → 30.0 | 0.30 → 4.67 | 15.18 |
| Canvas 2D | 空闲 | 13.7% → 14.9% | 8.1 → 8.1 | 15.13 → 15.80 | 4.06 |
| Canvas 2D | 交互 | 29.0% → 27.4% | 18.0 → 18.0 | 15.27 → 15.93 | 12.18 |

箭头表示鼠标穿透从关闭到开启时的变化。

1. CPU 使用率按 Chromium 进程树合计，100% 表示占满一个逻辑核心。
2. JS 绘制耗时统计每帧中受监测的画布调用，不含等待 GPU 完成或合成器显示画面的时间。
3. 测试桥接层仅统计输入区域消息的数量，未测量原生宿主的响应延迟。

这些数据仅用于比较浏览器端表现。测试未覆盖 Tauri、系统合成器、物理 GPU、多显示器或与其他应用的交互。

## 构建

仓库中的 `model/` 已包含构建和测试所需的模型。请准备 Node.js 22.12+ 或 24、npm、Bun 和 Python 3.11+。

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

浏览器测试在 Chromium 中运行实际的离线渲染流程，检查透明画布和六个交互区域，验证 WebGL 上下文丢失后的恢复以及软件渲染。Linux 缺少浏览器依赖时，可使用 Playwright 的 `install --with-deps chromium` 安装命令。

安装包为 `dist/io.github.licyk.desktop-pet-0.1.2.zip`，更新清单为 `dist/latest.json`。桌宠和设置页面共用一个内嵌模型资源的前端包。Git 会忽略构建生成的 `ui/` 目录。克隆仓库后，使用开发链接或打包前，请先在 `web/` 中运行 `npm ci` 和 `bun run build`。修改前端或模型后需要重新构建。如需修改角色，请查阅[美术与动画源文件说明](art/README.md)。

## 致谢与许可

扩展代码和原创分层角色模型采用 [GPL-3.0-only](LICENSE) 许可。[角色设定图与提示词](art/concept/README.md) 记录了绘制时使用的参考素材。随附的 WebAssembly 运行时 [PurismCore 1.1.0](https://github.com/SakuraMotion/PurismCore) 单独采用 [MIT 许可](runtime/LICENSE)。扩展不包含 Cubism Editor、专有的 Cubism Core 或第三方角色模型。
