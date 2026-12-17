# 四牌楼：失控的装甲 · Blender 源文件

本目录保存本模块野牛、灰狼车辆的 Blender 设计源文件，随模块独立维护。

- `bison.blend`、`wolf.blend`：车辆设计工程，包含模型、材质、灯光、相机与 12 秒转台 / 行驶动画。
- `build.py`：按 `bison` 或 `wolf` 重建车辆网格，保存 `.blend` 并导出 `assets/models/<kind>.glb`。
- `motion.py`：为工程中的车体、车轮与履带写入转台 / 行驶关键帧，由 `build.py` 调用。

在仓库根目录执行（会覆盖对应 `.blend` 与运行时 GLB）：

```bash
blender -b -t 6 -P games/campus-armor/blender/build.py -- bison --save-only
blender -b -t 6 -P games/campus-armor/blender/build.py -- wolf --save-only
```

去掉 `--save-only` 会在保存工程后继续渲染四张检视 PNG 到 `review/`，不参与站点发布。运行时模型位于 `games/campus-armor/assets/models/`，游戏代码与移植说明见[模块说明](../README.md)。
