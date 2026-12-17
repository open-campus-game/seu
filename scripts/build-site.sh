#!/usr/bin/env bash
# 组装可直接部署到 GitHub Pages 的纯静态站点。
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="${1:-$ROOT/_site}"

rm -rf "$OUT"
mkdir -p "$OUT/src" "$OUT/assets" "$OUT/vendor" "$OUT/docs/games/sipailou-2058"

cp "$ROOT/index.html" "$OUT/"
cp -R "$ROOT/src/." "$OUT/src/"
cp -R "$ROOT/assets/." "$OUT/assets/"
cp -R "$ROOT/vendor/." "$OUT/vendor/"
cp "$ROOT/docs/games/sipailou-2058/credits.html" "$OUT/docs/games/sipailou-2058/credits.html"
cp "$ROOT/docs/games/sipailou-2058/credits.html" "$OUT/docs/credits-2058.html"

for file in index.html src/main.js src/campus-walking/index.js src/games/sipailou-2058/index.js   assets/campus-common/models/hall.glb assets/games/sipailou-2058/models/iron-guard.glb   assets/campus-walking/audio/campus.mp3 assets/games/sipailou-2058/audio/siege.mp3   docs/games/sipailou-2058/credits.html docs/credits-2058.html; do
  test -f "$OUT/$file" || { echo "缺少运行时文件: $file" >&2; exit 1; }
done

echo "静态站点已生成: $OUT ($(du -sh "$OUT" | cut -f1))"
