# campus-common Blender 源工程

本目录保存 `campus-common` 共享校园资产的 Blender 源工程与生成脚本，不参与网页直接加载，也不会进入 `_site`。

- `sipailou.blend`、`build.py`、`hall.py`、`gym.py`：校园建筑与大礼堂 GLB
- `south-gate.blend`：南大门精修工程
- `avenue-lamp.blend`、`props.py`：路灯
- `repair-room.blend`、`repair-room.py`：维修店

通用工具在 `scripts/blender/`（`meshkit.py`、`export-model.py`），几何数据导出脚本在 `campus-common/tools/export.mjs`。在仓库根目录执行：

```bash
# 生成校园基础工程与大礼堂 GLB（会覆盖 sipailou.blend 与 hall.glb）
blender -b --factory-startup --python-exit-code 1 --python campus-common/blender/build.py

# 生成路灯 / 维修店
blender -b -P campus-common/blender/props.py
blender -b -t 2 -P campus-common/blender/repair-room.py

# 从已手工保存的工程导出 GLB
blender -b campus-common/blender/south-gate.blend --python-exit-code 1 -P scripts/blender/export-model.py
```

导出目标为 `campus-common/assets/models/`。第三方素材署名见 `games/sipailou-2058/credits.html`。
