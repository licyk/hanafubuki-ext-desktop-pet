# 小花 · Hanafubuki 桌宠

[English](README.md) · 简体中文

给 Hanafubuki 的 Live2D 桌宠。小花会眨眼、挥手、动耳朵，安静一会儿还会打盹。她可以跟你一起看实例，也可以留在桌面上。

![小花的角色设定图](art/concept/hana.png)

## 使用

1. 使用 Hanafubuki 0.5.3 或更新版本（扩展系统 v2）。0.2.0 为破坏性迁移，不再支持 0.4.x。从 [Releases](https://github.com/licyk/hanafubuki-ext-desktop-pet/releases/latest) 下载以 `.zip` 结尾的扩展包，在应用的扩展管理中安装并启用。源代码压缩包用于开发。
2. 小花默认出现在主界面右下方。点头部、耳朵、手或尾巴，或者用键盘聚焦小花后按 Enter。打开菜单也能选择摸头、动耳朵、挥手和开心。
3. 将鼠标移到操作栏可显示按钮，移开后自动隐藏。操作栏通常在上方，吸附到屏幕顶部时在下方。拖动手柄调整位置。在桌面悬浮窗中，也可以在 Live2D 画布上按住鼠标中键拖动小花。在菜单里选择主界面、实例管理或桌面悬浮窗。关闭目标窗口即可让小花回家。如果位置不便操作，可在设置页重置。
4. 在设置里预览大小，开关指针跟随、自动打盹、对话气泡和动作。关闭“隐藏操作栏”可让手柄、菜单和关闭按钮一直显示。指针跟随仅在小花的区域内生效。开启系统或扩展的减少动态效果后，保留表情、气泡及可点击的菜单。

动画使用打包的 MOC3 模型、纹理、动作、表情和物理参数，全程离线。无需 Python 后端、网络或全局鼠标权限。透明合成需要操作系统及窗口管理器支持。WebGL 不可用时使用软件渲染，帧率可能降低。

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
bun run check:bundle
cd ..
python -m pip install jsonschema
python scripts/package.py
python scripts/verify_release.py
```

浏览器测试在 Chromium 中运行实际的离线渲染流程，检查透明画布和六个交互区域，验证 WebGL 上下文丢失后的恢复以及软件渲染。Linux 缺少浏览器依赖时，可使用 Playwright 的 `install --with-deps chromium` 安装命令。

安装包为 `release/io.github.licyk.desktop-pet-0.2.0.zip`，更新清单为 `release/latest.json`。桌宠和设置使用原生 Vue 单入口 `dist/index.js`、样式 `dist/style.css`，与宿主共享 Vue。模型数据继续离线内置，PurismCore 通过宿主扩展资源协议加载。Git 忽略生成的 `dist/` 与 `release/`。推送匹配版本的 tag 触发验证与自动发布，手动触发仅验证。克隆仓库后，使用开发链接或打包前，请先在 `web/` 中运行 `npm ci` 和 `bun run build`。修改前端或模型后需要重新构建。如需修改角色，请查阅[美术与动画源文件说明](art/README.md)。

## 致谢与许可

扩展代码和原创分层角色模型采用 [GPL-3.0-only](LICENSE) 许可。[角色设定图与提示词](art/concept/README.md) 记录了绘制时使用的参考素材。随附的 WebAssembly 运行时 [PurismCore 1.1.0](https://github.com/SakuraMotion/PurismCore) 单独采用 [MIT 许可](runtime/LICENSE)。扩展不包含 Cubism Editor、专有的 Cubism Core 或第三方角色模型。
