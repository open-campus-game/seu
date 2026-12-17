# 开放校园 · 东南大学 文档

本仓库是「开放校园（open-campus-game）」组织下的东南大学四牌楼校区项目。文档按「校园本体 → 设计方法 → 游戏模块」组织，校园风光与游戏玩法分开叙述，方便后续参与者按需阅读与扩展。

## 文档导航

| 文档 | 内容 |
| --- | --- |
| [开放校园 · 东南大学 总体设计方案](campus/design.md) | 开放校园的定位、从整体到局部的校园空间设计、漫游体验、平台边界与长期路线 |
| [开放校园 · 设计方法与制作流程](campus/methods.md) | 资料考证与精度标准、尺度定位、建模管线、材质光照、性能分级、碰撞与测试方法、资源与托管 |
| [游戏模块 · 总览与扩展方向](../games/README.md) | 游戏模块如何附加在 开放校园之上，以及未来可扩展的 RPG、剧情、解谜等主题方向 |
| [游戏模块 · 四牌楼 2058](../games/sipailou-2058/README.md) | 当前已有的第一人称战役模块完整设计文档 |
| [四牌楼 2058 · 模型来源与许可](../games/sipailou-2058/credits.html) | 游戏运行时引用的模型许可页，随站点输出到 `games/sipailou-2058/credits.html`（并保留旧别名 `docs/credits-2058.html`） |

## 目录规范

```
/
├── index.html                 # 启动入口
├── shell/                     # 平台启动壳：静态截图主菜单、路由、模块加载
│   └── tests/                 # 启动壳回归测试：test-hub.py、test-registry.mjs
├── utils/                     # 通用纯工具：存储、稳定辅助、画质档位、表面细节
├── campus-common/             # 第一等：共享校园内容包（所有模块可复用）
│   ├── *.js                   # 几何、建筑、场景组装 world.js、碰撞查询
│   ├── assets/models/         # 共享校园模型（大礼堂、南门、路灯、维修店、字牌）
│   ├── blender/               # 校园共享 Blender 源工程与生成脚本
│   ├── tests/                 # 共享校园测试：test-paths.mjs
│   └── tools/                 # 共享校园工具：export.mjs
├── campus-walking/            # 第一等主模块：漫步东南大学
│   ├── index.js / audio.js / styles.css
│   ├── assets/                # 漫游音频与静态截图
│   ├── tests/                 # 漫游回归测试：test-walk.cjs
│   └── tools/                 # 漫游工具：campus.py 配乐生成
├── games/                     # 可扩展游戏层
│   ├── README.md              # 游戏模块总纲、接入原则与扩展方向
│   ├── campus-armor/          # 独立完整包：代码、assets、blender、tools、tests
│   └── sipailou-2058/         # 每个游戏一个独立完整包
│       ├── README.md          # 游戏设计文档
│       ├── credits.html       # 运行时模型许可页
│       ├── index.js / *.js / styles.css / audio.js
│       ├── assets/            # models / audio / images
│       ├── blender/           # 游戏专属 Blender 源工程与生成脚本
│       ├── tests/             # 游戏回归测试
│       └── tools/             # 游戏工具：siege.py 等
├── scripts/                   # 跨模块共享工具与站点运维
│   ├── audio/                 # ensemble.py、score.py、radio.py、generate-battle-radio.py
│   ├── blender/               # 通用 Blender 工具：meshkit.py、export-model.py
│   ├── build-site.sh          # 站点组装与构建自检
│   └── serve.py               # 本地预览服务器
├── docs/                      # 跨模块文档
│   ├── README.md              # 文档总览与目录约定
│   └── campus/                # 校园本体设计、方法与配图
└── vendor/                    # Three.js 等本地依赖
```

## 组织与命名约定

- **组织**：`open-campus-game`（开放校园），面向多所校园、多种游戏玩法的开源共建计划。
- **仓库**：每个校园一个仓库，仓库名使用学校简称（如本仓库 `seu`）；标题统一为「开放校园 · 学校名」，本仓库即「开放校园 · 东南大学」。
- **第一等公民**：`campus-common`（共享校园内容包）与 `campus-walking`（校园漫步主模块）位于顶层；游戏放在 `games/<game-id>/` 下，作为可扩展层。
- **完全内聚**：每个包自带代码、资源、Blender 源工程、`tools/` 工具、`tests/` 测试与许可 / 设计文档；跨模块共享工具才放入 `scripts/`；复制一个包目录即可理解或迁移该模块。
- **依赖方向**：`shell` 动态加载模块 → `campus-walking` / `games/*` → 可选复用 `campus-common`（纯校园内容）→ `utils` / `vendor`。`campus-common` 不反向依赖任何模块，也不包含 UI、主循环、输入、设置或游戏玩法。
- **模块自治**：主模块与游戏模块各自持有渲染器、主循环、输入、界面、音频与设置；不共享游戏框架，不设跨会话存档。
- **构建排除**：`scripts/build-site.sh` 只发布运行时文件，明确排除各包内的 `blender/`、`tests/`、`tools/`、`*.blend`、`*.py` 与 `*.md`；Blender 源工程、测试与工具不会进入 `_site`。
- **截图原则**：只保留当前有效、能代表最新状态的少量截图；旧版本过程截图、测试图、视频和过程音频不进入仓库。

## 模块边界

- **开放校园本体**：空间、建筑、道路、景观、光照、环境声、校园地图、建筑志与第一人称漫游。默认入口即进入校园漫游，不包含任务、武器或敌人。
- **游戏模块**：建立在校园世界之上的独立微应用。模块通过主菜单卡片或独立路由进入，拥有自己的渲染器、主循环、操控、界面、设置与音频；不提供跨会话存档，退出后销毁自身画布与监听器并回到主菜单。

后续新增校园内容时更新 `docs/campus/design.md` 与 `docs/campus/methods.md`；新增或调整游戏玩法时在 `games/<game-id>/` 下维护，并同步更新 `games/README.md` 的模块列表。
