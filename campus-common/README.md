# campus-common · 共享校园内容包

本目录是 开放校园的**第一等共享内容包**，只包含可复用的校园内容，不包含任何模块的渲染器、主循环、输入、界面或设置。

- 代码：几何、建筑参数、场景组装 `world.js`、材质、碰撞与地面高度查询。
- 资产：`assets/models/`（大礼堂、南门、路灯、维修店、字牌）。
- Blender：`blender/`（校园共享源工程 `sipailou.blend`、`south-gate.blend` 等与生成器）。
- 工具：`tools/export.mjs`（向 Blender 生成脚本导出几何数据）。
- 测试：`tests/test-paths.mjs`（道路铺装几何与路缘）。

`campus-walking` 与 `games/*` 都可以引用本包；本包不反向依赖任何模块。其他学校复用时，只需要替换本包的代码与资产内容即可。导出 / 生成命令见 `blender/README.md`。
