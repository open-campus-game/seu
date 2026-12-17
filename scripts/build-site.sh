#!/usr/bin/env bash
# 组装可直接部署到 GitHub Pages 的纯静态站点。
# 只复制运行时包，并明确排除模块内的 blender 源工程、tests/tools、.blend 与文档。
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="${1:-$ROOT/_site}"

rm -rf "$OUT"
mkdir -p "$OUT"

cp "$ROOT/index.html" "$ROOT/LICENSE" "$ROOT/NOTICE.txt" "$OUT/"
for dir in shell utils campus-common campus-walking games vendor; do
  cp -R "$ROOT/$dir/." "$OUT/$dir/"
done

# 排除仅用于开发的 Blender 源工程、测试、工具与文档，不能发布到站点。
find "$OUT" -type d \( -name blender -o -name tests -o -name tools \) -prune -exec rm -rf {} +
find "$OUT" -type f \( -name '*.blend' -o -name '*.blend1' -o -name '*.py' -o -name '*.pyc' -o -name '*.md' -o -name '.DS_Store' \) -delete

# 保留运行时许可页，并提供旧地址兼容别名。
mkdir -p "$OUT/docs"
sed 's|[.][.]/[.][.]/NOTICE.txt|../NOTICE.txt|g' "$ROOT/games/sipailou-2058/credits.html" > "$OUT/docs/credits-2058.html"

for file in index.html LICENSE NOTICE.txt vendor/LICENSE.txt shell/hub-hero.jpg shell/main.js campus-walking/index.js games/sipailou-2058/index.js \
  campus-common/assets/models/hall.glb games/sipailou-2058/assets/models/iron-guard.glb \
  campus-walking/assets/audio/campus.mp3 games/sipailou-2058/assets/audio/siege.mp3 \
  games/sipailou-2058/credits.html docs/credits-2058.html; do
  test -s "$OUT/$file" || { echo "缺少运行时文件: $file" >&2; exit 1; }
done
for excluded in campus-common/blender campus-walking/blender games/sipailou-2058/blender campus-common/blender/sipailou.blend \
  shell/tests campus-common/tests campus-common/tools campus-walking/tests campus-walking/tools \
  games/campus-armor/tests games/campus-armor/tools games/sipailou-2058/tests games/sipailou-2058/tools; do
  test ! -e "$OUT/$excluded" || { echo "构建产物中不应包含: $excluded" >&2; exit 1; }
done

echo "静态站点已生成: $OUT ($(du -sh "$OUT" | cut -f1))"
