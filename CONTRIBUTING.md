# 参与贡献

欢迎一起建设「开放校园」！无论是修正一扇窗的比例、补充可公开使用的史料，还是基于校园世界制作独立游戏模块，都非常欢迎。

## 可以贡献什么

- **校园内容（优先）**：建筑比例、立面、材质、年代、道路与标牌纠错；室内、景观、光影与声音。
- **漫步体验**：操作手感、触控、无障碍、加载速度、移动端与 Safari 性能。
- **游戏模块**：基于校园世界制作独立玩法（RPG、剧情、解谜、导览、竞速等）。
- **测试与文档**：回归用例、真机性能记录、设计文档与截图更新。

## 开发流程

1. Fork 并克隆仓库，新建分支。
2. 本地预览：
   ```bash
    python3 scripts/serve.py
    # 打开 http://127.0.0.1:8769/
   ```
3. 修改后运行相关检查：
   ```bash
    python3 shell/tests/test-hub.py           # Chrome 与 Python playwright，模拟多游戏目录
    node campus-common/tests/test-paths.mjs
    node games/sipailou-2058/tests/test-march.mjs
    node games/sipailou-2058/tests/test-wreckage.mjs
    node campus-walking/tests/test-walk.cjs   # 需要 Chrome 与 Node playwright-core
    python3 games/sipailou-2058/tests/test-campaign.py  # 需要 Chrome 与 Python playwright
    python3 games/sipailou-2058/tests/test-media.py
    bash scripts/build-site.sh _site      # 构建并自检，确认 Blender / tests / tools / 文档未进入站点
   ```
4. 更新文档：校园内容改 `docs/campus/design.md` / `docs/campus/methods.md`，游戏内容改 `games/<game-id>/README.md`。
5. 提交 Pull Request，说明改动内容、验证方式、素材来源与许可。

## PR 自动检查

[检查工作流](.github/workflows/pr.yml) 对 PR 自动运行，也可手动触发。它只有读取仓库的权限，不发布站点。

PR 默认只跑静态检查（站点构建、模块注册、路径与碰撞等），耗时约十几秒：

```bash
bash scripts/build-site.sh _site/seu
node shell/tests/test-registry.mjs _site/seu
node campus-common/tests/test-paths.mjs && node games/sipailou-2058/tests/test-march.mjs && node games/sipailou-2058/tests/test-wreckage.mjs
```

PR 不跑游戏浏览器测试。需要时手动触发 [浏览器回归测试](.github/workflows/browser-tests.yml)，它会并行运行 `shell/tests/test-hub.py`、`games/sipailou-2058/tests/test-media.py`、`games/campus-armor/tests/test-armor.py`、`games/campus-armor/tests/test-armor-autoplay.py`。浏览器检查使用构建产物、模拟 GitHub Pages 子路径，并通过 `?quality=low` 降低软件渲染开销。本地可在仓库根目录复现：

```bash
python3 -m pip install playwright==1.58.0
python3 -m playwright install chromium
bash scripts/build-site.sh _site/seu
python3 -m http.server 8770 --bind 127.0.0.1 --directory _site
```

另开终端运行：

```bash
export GAME_URL='http://127.0.0.1:8770/seu/?quality=low' BROWSER_CHANNEL=chromium
python3 shell/tests/test-hub.py
python3 games/sipailou-2058/tests/test-media.py
python3 games/campus-armor/tests/test-armor.py
python3 games/campus-armor/tests/test-armor-autoplay.py
```

完整漫游与战役测试仍独立运行。南高院铺装连通性和终战动画断言在基线版本中未通过，修复后再纳入自动检查。自动检查无法判断素材授权，提交者和评审者需核对原始许可。

## 项目结构与依赖方向

- **命名**：显示名统一为「开放校园 · 学校名」；主模块「漫步东南大学」；游戏模块使用自己的标题与 `game-id`（如「决战四牌楼：2058」/ `sipailou-2058`）。
- **顶层包**：
  - `shell/`：静态截图主菜单、路由、模块加载；不启动 WebGL，不包含任何玩法。
  - `utils/`：通用纯工具。
  - `campus-common/`：第一等共享校园内容包（几何、场景组装 `world.js`、碰撞、共享模型、Blender）。
  - `campus-walking/`：第一等主模块（漫步东南大学：独立渲染、主循环、UI、音频、样式、设置）。
  - `games/<game-id>/`：独立游戏包，自带代码、`assets/`、`blender/`、`tools/`、`tests/`、`README.md`、`credits.html`。
  - 各包的 `tests/` 放模块回归测试，`tools/` 放模块专用生成 / 处理工具；跨模块共享工具留在 `scripts/`（如 `scripts/blender/`、`scripts/audio/`、`scripts/build-site.sh`、`scripts/serve.py`）。
- **依赖单向**：`shell` 动态加载模块；`campus-walking` / `games/*` 可选复用 `campus-common`；`campus-common` 只依赖 `utils`、`vendor`，**禁止反向依赖任何模块**，也不放 UI、主循环、输入、设置或玩法。
- **游戏完全自治**：不提取统一游戏框架；每个游戏自己管理渲染器、主循环、输入、HUD、设置、音频与资源。入口导出 `mount(ctx)` 并返回 `unmount()`，退出时必须销毁自己的 canvas、监听器、DOM、音轨与样式；主菜单不感知游戏内部。

新增玩法可从[最小可运行模块](games/README.md#最小可运行模块)开始。主模块固定占据首页主入口，游戏按注册顺序展示。

## 代码与内容约定

- **纯静态、零构建**：原生 ES Modules、相对路径，确保在 GitHub Pages 的 `/seu/` 子路径可用；不引入打包器、框架或外部 CDN。
- **入口兼容**：主菜单、`#/walk`、`#walk`/`#hall` 等旧观景点链接、各模块独立设置保持可用。
- **移动端优先**：交互同时兼顾键鼠与触屏，避免每帧产生大量临时对象；首页竖屏单列、横屏双栏，游戏目录可滚动。
- **资源归属**：
  - 共享校园内容 → `campus-common/assets/`（模型）与 `campus-common/blender/`；
  - 主模块 → `campus-walking/assets/{audio,images}/`；
  - 游戏 → `games/<game-id>/assets/{models,audio,images}/` 与 `games/<game-id>/blender/`；
  - 通用 Blender 工具 → `scripts/blender/`（`meshkit.py`、`export-model.py`）。
- **Blender 约定**：按归属放入对应包，不再平铺；手工修改保存 `.blend` 后用 `scripts/blender/export-model.py` 导出；批量生成脚本会覆盖同名工程；旧版设计及时清理，不留在仓库。
- **构建排除**：`scripts/build-site.sh` 只复制各包运行时文件，强制排除 `blender/`、`tests/`、`tools/`、`*.blend`、`*.py`、`*.md`；不要把运行时资产放进这些目录。
- **截图**：只保留当前构建生成的最新实机截图（3–5 张），游戏放在 `games/<game-id>/assets/images/`，文档设计配图放在 `docs/campus/images/`；不提交旧版过程截图、测试图、视频和试听音频。
- **改动克制**：保持现有紧凑代码风格，不顺手重构无关模块，不引入未使用资产。

## 素材与授权

- 只收录可公开使用的素材；**不要提交**来源不明的参考原图、网页快照、第三方压缩包或未确认授权的照片、贴图。
- 第三方素材须在 [NOTICE.txt](NOTICE.txt) 中登记作者、原始链接、许可、改动及衍生文件。游戏素材还需更新对应的 `games/<game-id>/credits.html`，包括远景模型和截图。
- 现有南门字牌作为保留原貌的个例，授权待核实。不要据此引入其他未获授权的照片或贴图。
- AI 生成内容需在 PR 中说明来源与可开源依据；考证资料只记录公开来源链接与结论，不打包原始照片或快照。

## Pull Request 检查清单

- [ ] 主菜单、漫步与现有游戏模块正常，控制台无新增报错；模块退出后无 canvas、监听器或样式残留；
- [ ] 未提交 `.DS_Store`、`__pycache__`、本地缓存或未授权素材；
- [ ] 新素材已登记来源与许可，旧版资源已清理；
- [ ] 已更新对应设计文档、必要测试与当前状态截图；
- [ ] `bash scripts/build-site.sh _site` 成功，且 `_site` 中不含 `blender/`、`tests/`、`tools/`、`.blend`、`.py`、`.md`。