#!/usr/bin/env bash
# 组装可直接部署到 GitHub Pages 的纯静态站点。
# 只包含运行时必需文件，不包含 Blender 工程、考证资料、测试脚本和部署工作流。
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="${1:-$ROOT/_site}"

rm -rf "$OUT"
mkdir -p "$OUT/docs"

cp "$ROOT/index.html" "$ROOT/signal.css" "$ROOT"/*.js "$OUT/"
cp -R "$ROOT/vendor" "$ROOT/models" "$ROOT/audio" "$OUT/"
cp "$ROOT/docs/games/sipailou-2058/credits.html" "$OUT/docs/credits-2058.html"

# 部署前的最低限度自检，避免漏掉游戏启动所需文件。
for file in index.html walk.js signal.css vendor/three.module.min.js \
  models/hall.glb models/south-gate.glb audio/campus.mp3 docs/credits-2058.html; do
  test -f "$OUT/$file" || { echo "缺少运行时文件: $file" >&2; exit 1; }
done

echo "静态站点已生成: $OUT ($(du -sh "$OUT" | cut -f1))"
