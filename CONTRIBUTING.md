# 参与贡献

欢迎一起建设「AI开放世界校园」！无论是修正一扇窗的比例、补充可公开使用的史料，还是基于校园世界做一个全新的游戏模块，都非常欢迎。

## 可以贡献什么

- **校园本体（优先）**：建筑比例、立面、门窗、柱式、材料、年代、道路与标牌纠错；模型与材质精修；室内空间扩展；季节、天气、光影与声音氛围。
- **漫游体验**：操作手感、触控、无障碍、加载速度、移动端与 Safari 兼容、性能优化。
- **游戏模块**：基于 AI开放世界校园制作 RPG、剧情、解谜、导览、竞速等附加玩法；模块必须独立于漫游，自带渲染、操控、界面、设置与资源，按需加载、退出后清理干净；不引入跨会话存档。
- **测试与文档**：补充回归用例、真机性能记录、设计文档与英文说明。

## 开发流程

1. Fork 并克隆仓库，新建分支。
2. 本地启动预览：

   ```bash
   python3 -m http.server 8734 --bind 127.0.0.1
   # 打开 http://127.0.0.1:8734/
   ```

   也可以使用带 gzip 与无缓存头的本地服务：

   ```bash
   python3 scripts/serve.py
   # 打开 http://127.0.0.1:8769/play/
   ```

3. 修改后运行相关检查：

   ```bash
   node scripts/test-paths.mjs
   node scripts/test-march.mjs
   node scripts/test-walk.cjs            # 需要 Chrome 与 Node playwright-core
   python3 scripts/test-campaign.py      # 需要 Chrome 与 Python playwright
   python3 scripts/test-media.py
   ```

4. 更新文档：校园内容改 `docs/campus/design.md` / `docs/campus/methods.md`，玩法内容改 `games/<game-id>/`。
5. 提交 Pull Request，说明改动内容、验证方式、素材来源与许可。

## 代码与内容约定

- **纯静态、零构建**：原生 ES Modules；不要引入打包器、框架或需要联网的 CDN 资源。
- **模块自治**：不提取统一游戏框架；每个游戏模块自己管理渲染器、主循环、输入、HUD、设置、音频与资源，退出时必须销毁自己的 canvas、监听器与 DOM。
- **不设跨会话存档**：不新增跨会话游戏存档/最佳成绩存储，避免游戏增多后存档管理混乱；各模块仅可保存自己的设置偏好。
- **相对路径**：所有资源使用 `./` 相对路径，保证在 GitHub Pages 的 `/seu/` 子路径下可用。
- **校园与游戏解耦**：校园层模块不得依赖任何具体游戏玩法；漫游模式不出现任务、敌人、武器或战斗界面；游戏模块独立管理输入、HUD、音轨与存储，退出时完整清理。
- **保持现有入口兼容**：主菜单、`#/walk`、观景点路由、校园图、建筑志与各模块独立设置不应被破坏。
- **移动端优先考虑**：新增交互需同时兼顾键鼠与触屏，避免每帧产生大量临时对象。
- **改动克制**：保持现有代码风格（紧凑、直接、少依赖），不要顺手重构无关模块。

## 新增内容的位置

- 校园建筑参数与生成：根目录对应模块（如 `buildings.js`、`district.js`、`modern.js`、`gym.js`、`perimeter.js`、`landscape.js` 等）。
- 共享校园内容：`campus-common/` 与 `campus-common/assets/`；主模块：`campus-walking/` 与 `campus-walking/assets/`；游戏模块：`games/<game-id>/` 与 `games/<game-id>/assets/`；公共纯工具：`utils/`；平台壳与主菜单：`shell/`；Blender 源工程与导出脚本：共享工具在 `scripts/blender/`，校园共享内容在 `campus-common/blender/`，游戏专属在 `games/<game-id>/blender/`。
- 游戏模块：独立 JS 模块与对应 `games/<game-id>/README.md`；若新增运行时目录，请同步更新 `scripts/build-site.sh`；注意 `blender/` 等开发文件不进入站点。
- 文档配图：`docs/campus/images/`；游戏截图：`games/<game-id>/images/`，只保留当前有效的少量截图，不提交旧版本过程截图。

## 素材与授权要求

- 仓库只收录可公开使用的素材；**不要提交**来源不明的参考原图、网页快照、第三方压缩包或未确认授权的照片、贴图。
- 第三方素材必须保留作者、原始链接、许可名称与改动说明；运行时会展示的素材同步登记到 对应游戏目录下的 `credits.html`（四牌楼 2058：`games/sipailou-2058/credits.html`）。
- 南门字牌贴图 `campus-common/assets/models/plaques.png` 的来源授权仍待核对；如你提交相关改动，请优先替换为无版权风险的方案（加载失败时游戏已有字体回退）。
- 不使用可能侵犯他人肖像、商标或版权的素材；AI 生成内容需在 PR 中说明来源与可开源依据。
- 考证资料仅记录公开来源链接与结论，不把原始照片或网页快照打包进仓库。

## Pull Request 检查清单

- [ ] 本地首页、漫步与现有游戏模块正常，控制台无新增报错；
- [ ] 没有提交 `.DS_Store`、`__pycache__`、本地缓存或未授权素材；
- [ ] 新素材已登记来源与许可；
- [ ] 已更新对应设计文档与必要的回归测试；
- [ ] `bash scripts/build-site.sh _site` 可以成功生成静态站点。
