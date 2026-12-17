# 参与贡献

欢迎一起建设「AI开放世界校园」！无论是修正一扇窗的比例、补充可公开使用的史料，还是基于校园世界制作独立游戏模块，都非常欢迎。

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
   # 打开 http://127.0.0.1:8769/play/
   ```

3. 修改后运行相关检查：

   ```bash
   node scripts/test-paths.mjs
   node scripts/test-march.mjs
   node scripts/test-wreckage.mjs
   node scripts/test-walk.cjs            # 需要 Chrome 与 Node playwright-core
   python3 scripts/test-campaign.py      # 需要 Chrome 与 Python playwright
   python3 scripts/test-media.py
   bash scripts/build-site.sh _site      # 构建并自检，确认 Blender / 文档未进入站点
   ```

4. 更新文档：校园内容改 `docs/campus/design.md` / `docs/campus/methods.md`，游戏内容改 `games/<game-id>/README.md`。
5. 提交 Pull Request，说明改动内容、验证方式、素材来源与许可。

## 项目结构与依赖方向

- **命名**：显示名统一为「AI开放世界校园 · 学校名」；主模块「漫步东南大学」；游戏模块使用自己的标题与 `game-id`（如「决战四牌楼：2058」/ `sipailou-2058`）。
- **顶层包**：
  - `shell/`：静态截图主菜单、路由、模块加载；不启动 WebGL，不包含任何玩法。
  - `utils/`：通用纯工具。
  - `campus-common/`：第一等共享校园内容包（几何、场景组装 `world.js`、碰撞、共享模型、Blender）。
  - `campus-walking/`：第一等主模块（漫步东南大学：独立渲染、主循环、UI、音频、样式、设置）。
  - `games/<game-id>/`：独立游戏包，自带代码、`assets/`、`blender/`、`README.md`、`credits.html`。
- **依赖单向**：`shell` 动态加载模块；`campus-walking` / `games/*` 可选复用 `campus-common`；`campus-common` 只依赖 `utils`、`vendor`，**禁止反向依赖任何模块**，也不放 UI、主循环、输入、设置或玩法。
- **游戏完全自治**：不提取统一游戏框架；每个游戏自己管理渲染器、主循环、输入、HUD、设置、音频与资源。入口导出 `mount(ctx)` 并返回 `unmount()`，退出时必须销毁自己的 canvas、监听器、DOM、音轨与样式；主菜单不感知游戏内部。
- **配置分开、不设存档**：主模块与每个游戏使用各自独立的设置命名空间（如 `oc.seu.campus.*`、`oc.seu.2058.*`）；不保存跨会话进度或最佳成绩，只允许保存本模块设置偏好。
- **漫步不做画风切换**：保持单一清晰画风，不重新引入梦核 / 滤镜模式。

## 代码与内容约定

- **纯静态、零构建**：原生 ES Modules、相对路径，确保在 GitHub Pages 的 `/seu/` 子路径可用；不引入打包器、框架或外部 CDN。
- **入口兼容**：主菜单、`#/walk`、`#walk`/`#hall` 等旧观景点链接、各模块独立设置保持可用。
- **移动端优先**：交互同时兼顾键鼠与触屏，避免每帧产生大量临时对象；主菜单保持单列可滚动。
- **资源归属**：
  - 共享校园内容 → `campus-common/assets/`（模型）与 `campus-common/blender/`；
  - 主模块 → `campus-walking/assets/{audio,images}/`；
  - 游戏 → `games/<game-id>/assets/{models,audio,images}/` 与 `games/<game-id>/blender/`；
  - 通用 Blender 工具 → `scripts/blender/`（`meshkit.py`、`export-model.py`）。
- **Blender 约定**：按归属放入对应包，不再平铺；手工修改保存 `.blend` 后用 `scripts/blender/export-model.py` 导出；批量生成脚本会覆盖同名工程；旧版设计及时清理，不留在仓库。
- **构建排除**：`scripts/build-site.sh` 只复制各包运行时文件，强制排除 `blender/`、`*.blend`、`*.py`、`*.md`；不要把运行时资产放进 `blender/` 或文档目录。
- **截图**：只保留当前构建生成的最新实机截图（3–5 张），游戏放在 `games/<game-id>/assets/images/`，文档设计配图放在 `docs/campus/images/`；不提交旧版过程截图、测试图、视频和试听音频。
- **改动克制**：保持现有紧凑代码风格，不顺手重构无关模块，不引入未使用资产。

## 素材与授权

- 只收录可公开使用的素材；**不要提交**来源不明的参考原图、网页快照、第三方压缩包或未确认授权的照片、贴图。
- 第三方素材必须保留作者、原始链接、许可名称与改动说明；运行时展示的素材登记到对应 `games/<game-id>/credits.html`。
- 南门字牌贴图 `campus-common/assets/models/plaques.png` 来源授权仍待核对；建议替换为无版权风险方案（加载失败时已有字体回退）。
- AI 生成内容需在 PR 中说明来源与可开源依据；考证资料只记录公开来源链接与结论，不打包原始照片或快照。

## Pull Request 检查清单

- [ ] 主菜单、漫步与现有游戏模块正常，控制台无新增报错；模块退出后无 canvas、监听器或样式残留；
- [ ] 未新增跨会话存档，设置使用独立命名空间；
- [ ] 未提交 `.DS_Store`、`__pycache__`、本地缓存或未授权素材；
- [ ] 新素材已登记来源与许可，旧版资源已清理；
- [ ] 已更新对应设计文档、必要测试与当前状态截图；
- [ ] `bash scripts/build-site.sh _site` 成功，且 `_site` 中不含 `blender/`、`.blend`、`.py`、`.md`。
