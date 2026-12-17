# Blender 资产源工程

本目录保存运行时 3D 资产的 **Blender 源工程、生成脚本和导出工具**，不参与网页直接加载，也不会进入 `_site` 发布包。运行时使用的是导出到 `assets/` 下的 GLB / 贴图。

## 定位与目录分层

Blender 资产按与 `src/`、`assets/` 相同的归属分层，方便多校园和多游戏扩展：

```
blender/
├── tools/                     # 通用工具
│   ├── meshkit.py             # 参数化建模工具与导出 / 保存约定
│   └── export-model.py        # 导出当前打开的手工精修工程为 GLB
├── campus-common/             # 校园共享内容（所有模块可用）
│   ├── sipailou.blend         # 校园建筑与礼堂总工程
│   ├── build.py / hall.py / gym.py
│   ├── south-gate.blend       # 南大门精修工程
│   ├── avenue-lamp.blend / props.py
│   └── repair-room.blend / repair-room.py
└── games/
    └── sipailou-2058/         # 决战四牌楼：2058 专属资产
        ├── armada.py          # 巡行机、夜枭、黑钟等生成器
        ├── field.py           # 雨燕 / 流星 / 回廊第一人称模型
        ├── crystal.py         # 补给晶体 / 钟芯
        ├── flagship-light.py  # 旗舰 UV、光照贴图与 GLB 烘焙
        ├── finish-metal.py    # 装备与装甲接触阴影烘焙
        ├── distance.py        # 远景 LOD 合并模型
        └── *.blend            # 对应的可编辑工程
```

- `blender/campus-common/` → 导出到 `assets/campus-common/models/`
- `blender/games/<game-id>/` → 导出到 `assets/games/<game-id>/models/`
- 源工程与运行时资源一一对应；新增模型时按归属放入对应目录，不要继续平铺在 `blender/` 根目录。
- 公共脚本通过 `tools/meshkit.py` 完成参数化建模，并自动按资产名选择保存 / 导出目录。

## 常用命令（在仓库根目录执行）

生成校园基础工程与大礼堂 GLB（会覆盖 `sipailou.blend` 和 `hall.glb`，手改前请另存）：

```bash
blender -b --factory-startup --python-exit-code 1 --python blender/campus-common/build.py
```

生成游戏模型：

```bash
blender -b -t 4 -P blender/games/sipailou-2058/armada.py
blender -b -P blender/games/sipailou-2058/field.py
blender -b -P blender/games/sipailou-2058/crystal.py
```

重新生成灯笼或维修店：

```bash
blender -b -P blender/campus-common/props.py
blender -b -t 2 -P blender/campus-common/repair-room.py
```

从已手工编辑保存的工程重新导出对应 GLB（南门、路灯、维修店、装备、装甲单位等）：

```bash
blender -b blender/campus-common/south-gate.blend --python-exit-code 1 -P blender/tools/export-model.py
blender -b blender/games/sipailou-2058/iron-guard.blend --python-exit-code 1 -P blender/tools/export-model.py
```

旗舰与金属接触阴影烘焙：

```bash
blender -b blender/games/sipailou-2058/black-flagship.blend --python-exit-code 1 -P blender/games/sipailou-2058/flagship-light.py
blender -b -P blender/games/sipailou-2058/finish-metal.py
blender -b --disable-autoexec --python-exit-code 1 -P blender/games/sipailou-2058/distance.py
```

## 约定

- 手工修改请直接保存对应 `.blend` 后再用 `export-model.py` 导出；批量生成脚本会覆盖同名工程与 GLB。
- 第三方改编模型保留来源、许可与改动说明：铁犀、夜枭署名见 `docs/games/sipailou-2058/credits.html`。
- 不提交来源不明的原始模型、参考照片或外部资产压缩包。
