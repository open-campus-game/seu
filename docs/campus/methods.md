# 开放校园 · 东南大学 设计方法与制作流程

本文记录“怎样做出可信、可玩、可持续维护的开放校园”，供后续建模、开发和贡献者参考。具体校园空间设计见[总体设计方案](design.md)，游戏模块设计见[游戏模块文档](../games/README.md)。

## 一、资料考证与精度标准

### 资料来源

- **公开地图**：OpenStreetMap 数据（© OpenStreetMap contributors，ODbL 1.0）用于总图轮廓、道路、围墙与建筑定位；游戏内校园图保留署名。
- **公开图纸与照片**：仅使用可公开引用或已获许可的资料，记录来源与用途；照片需校正透视后用于立面比对。
- **估算与推断**：资料不足的部位（如部分侧立面、入口、次要建筑层数与开间、门内外短街）必须明确标注为估算或推定，不冒充实测。
- **参考资料不随仓库分发**：仓库不保存第三方原图、网页快照或来源不明的外部资产；需要引用时只写出来源链接与考证结论。提交新资料前请先确认授权。

### 精度目标

| 项目 | 目标 |
| --- | --- |
| 核心建筑位置、道路边界 | 误差 1 米以内 |
| 主要建筑尺寸 | 2% 以内 |
| 建筑高度 | 3% 以内 |
| 门窗柱距 | 5% 以内 |
| 独立验证 | 用建模输入之外的独立数据验证，不能从建模输入反推精度 |

对无法满足目标的建筑，在文档中说明“示意 / 草模 / 待核对”，避免把目标值当作已验收结果。

## 二、尺度、坐标与年代

- 世界坐标 1 单位 = 1 米；人物约 1.75 米，视高 1.65 米，普通步速 1.4 米 / 秒。
- 漫游快走：室外 12 米 / 秒便于检视长轴线，进入大礼堂室内后降为 4 米 / 秒。
- 以中轴为组织基准：南大门约在 Z = 283，大礼堂位于轴线北端；中轴全长约 259 米，大礼堂高度以 34 米为控制值。
- 采用有选择的当代校园风貌（保留 1965 年礼堂两翼，移除 2002 年水池与涌泉），跨年代但不绑定具体年份；未来年代模式需标明年代与推断部分。

## 三、建模管线

开放校园采用“参数化生成 + Blender 精修 + GLB 运行时加载”的混合流程：

1. **参数化白模与体量**
   - `buildings.js`、`facades.js`、`district.js`、`modern.js`、`gym.js`、`auditorium.js` 等用 Three.js 与参数化几何描述建筑尺度、层高、开间、柱廊、山花、窗列与台阶段。
   - `geometry.js` 提供基础几何与变换工具；`scripts/export.mjs` 将几何数据交给 Blender 脚本。
2. **Blender 工程**
   - `blender/build.py` 在 Blender 中转换坐标、按建筑与材质分组并生成 `blender/sipailou.blend` 基础工程。
   - 大礼堂、老体育馆、南大门、敌人、装备等各有独立脚本或工程（如 `blender/hall.py`、`blender/gym.py`、`blender/armada.py`、`blender/field.py`、`blender/south-gate.blend` 等）。
   - 手工修改应另存独立工程；导出时使用 `blender/export-model.py`（或对应导出步骤），避免批量生成脚本覆盖手改成果。
   - 运行 Blender 时建议禁用自动脚本执行（`--disable-autoexec`）并检查退出码。
3. **GLB 运行时优先，失败时回退**
   - 重点建筑与道具导出为 GLB 放入 `models/`，网页加载成功后替换参数化基础体量；加载失败时保留简化模型，保证页面仍可浏览。
   - 典型产物：`hall.glb`（大礼堂）、`south-gate.glb`（南大门）、`avenue-lamp.glb`、`repair-room.glb`、`distant-units.glb`（远景简化敌人）、`field-*.glb`、`clock-crystal.glb` 等。
4. **浏览器实时生成的部分**
   - 道路与铺装、路缘石、草坪与草丛、树木与树冠、围墙、长椅、球场、路灯、落叶、积水涟漪、雾与天空、远景和后期效果在浏览器中生成，减少静态资源体积并方便参数调整。
5. **建筑拆分建议**

   每栋建筑按外壳、柱廊、台阶、门窗、碰撞和内部空间拆分；门洞对齐室内楼面，开门前预加载室内资源。

## 四、材质、光照与氛围

- 渲染基于本地 Three.js r180 与 WebGL 2，不依赖外部 CDN。
- 主色：暖米灰墙面、石材、氧化铜、深色木门、青灰砖；石材、砖缝、木纹、磨损与湿润反光通过程序纹理与表面细节模块生成。
- 光照以默认深秋下午侧光为基准，配合阴影贴图、环境遮蔽与材质反光；旗舰等关键资产使用离线光照贴图或顶点遮蔽。
- 树冠风动（`campus-wind.js`）、落叶、积水涟漪、灯下薄雾和远空巡航由轻量程序动画实现。
- 梦核模式与清晰模式切换仅改变画面风格（雾密度、色调、泛光、颗粒等），不改变机位、建筑与年代组合。
- 克制使用泛光、景深与雾；优先保证远处轮廓、近处材质和道路可读性。

## 五、性能与画质分级

### 画质档位

| 档位 | 像素比上限 | 阴影贴图 | 常规单位切换距离 | 草丛 |
| --- | ---: | ---: | ---: | --- |
| 高 | 1.35 | 2048 | 48 米 | 保留 |
| 中 | 1 | 1024 | 32 米 | 保留 |
| 低 | 0.76 | 关闭 | 21 米 | 仅地面纹理 |

- 触屏默认中档，其余设备默认高档；选择保存在当前站点，可随时切换。
- 铁犀等大型单位的 LOD 切换距离增加 28%，阈值两侧留出 2 米余量避免反复切换；远景使用简化模型，加载失败时回退到精细模型。
- 碰撞与任务判定不依赖画质档位。

### 压力测试基线

在梧桐道同一机位、960 × 540 视口、24 个常规敌人下（软件 WebGL，衡量渲染工作量而非真机帧率）：

| 配置 | 绘制调用 | 三角形 |
| --- | ---: | ---: |
| 高 | 932 | 1,965,799 |
| 中 | 605 | 1,617,509 |
| 低 | 479 | 915,910 |

### 性能目标与待办

- 目标：主流电脑 1080p 60 FPS、低档 30 FPS；手机横屏可玩。
- 待完善：手机真机与 Safari 本体验证、首次进入大礼堂的加载停顿、左摇杆斜推偶发失控、加载时间与内存监控。
- 优化方向：Draco / meshopt / KTX2 压缩、分区加载、室内资源预加载、音频延迟加载、对象池与固定容量粒子。

## 六、碰撞、可达性与交互

- 建筑主体使用矩形碰撞近似，前廊和台阶按分级台阶抬升视点；树池、灯座等小型障碍按实际需要添加碰撞或保持可穿过。
- 大礼堂中央木门可开启，室内门洞与楼面对齐；进入室内后速度与混响切换，离开后恢复。
- 前工院西侧门洞连接梧桐道与内院，内院可环绕步行；离开到西路后院内玩法单位暂停追击（若游戏模块需要）。
- 可达性检查：`scripts/test-walk.cjs` 以 0.5 米网格排除障碍物和草地，只允许前后左右四向连通，验证 25 个观景点、东西门外及南门到礼堂的铺装通路；同时模拟开门、上台与返回。
- 漫游与游戏模块输入独立绑定：`W/S`、方向键、`A/D`、`Shift`、鼠标拖动、滚轮、`M`、`E`、`H`、`B`、`F`、`Esc`；触屏提供虚拟摇杆与环视区域。

## 七、代码模块分工

| 类别 | 模块 | 说明 |
| --- | --- | --- |
| 入口与宿主 | `index.html`、`signal.css`、`walk.js`、`storage.js` | 页面结构、渲染循环、输入、漫游、碰撞与模式切换 |
| 校园建筑 | `buildings.js`、`district.js`、`modern.js`、`gym.js`、`facades.js`、`geometry.js`、`perimeter.js`、`annexes.js`、`jinling-offices.js`、`teaching-courts.js` | 建筑参数与体量、围墙、片区建筑 |
| 场地景观 | `landscape.js`、`grounds.js`、`courtyard.js`、`avenue.js`、`roadside.js`、`court-signs.js`、`campus-wind.js`、`surface-detail.js` | 道路铺装、草地植被、庭院、路灯、标牌与风动 |
| 材质表现 | `materials.js`、`memory.js`、`quality.js`、`auditorium.js` | 程序纹理、梦核后期、画质分级、礼堂门与室内表现 |
| 场景细节 | `repair-shop.js`、`repair-finish.js`、`repair-paper.js`、`particles.js`、`traces.js`、`wreckage.js`、`metal.js`、`crystal.js` | 维修店、金属表面、粒子与残骸（部分供游戏模块使用） |
| 游戏模块 | `campaign.js`、`swarm.js`、`forms.js`、`flagship.js`、`finale.js`、`radar.js`、`march.js`、`archive.js` | 战役流程、敌人、装备、旗舰、终战、雷达、图鉴 |
| 声音 | `sound.js`、`stability.js` | 环境音、配乐混音、广播与音效 |
| 资源 | `vendor/`、`models/`、`audio/`、`blender/` | Three.js 本地副本、运行时资产、音频、Blender 源工程与脚本 |
| 工具 | `scripts/`、`.github/workflows/` | 本地服务器、站点组装、测试、Pages 部署 |

## 八、测试与验收

本地预览：

```bash
python3 scripts/serve.py          # http://127.0.0.1:8769/play/
# 或
python3 -m http.server 8734 --bind 127.0.0.1
```

回归命令：

```bash
node scripts/test-paths.mjs          # 道路铺装几何与路缘
node scripts/test-march.mjs          # 敌人入场评分、绕行与飞行路线
node scripts/test-walk.cjs           # 需要 Chrome + playwright-core，模拟帧验证可走性与开关门
python3 scripts/test-campaign.py     # 需要 Chrome + Python Playwright，战役流程
python3 scripts/test-media.py        # 音频解码、加载与设置持久化
python3 scripts/test-performance.py  # 固定视角渲染工作量统计
```

验收要点：

- 关闭文字和地图后，熟悉校园的人能否凭道路、树影和轮廓找出各建筑。
- 从南门到礼堂、前工院内院、西操场、老体育馆与东西门是否连续可走并可返回。
- 模型加载失败时是否有简化回退，不出现白屏或阻塞。
- 画质切换、移动端触控、音量设置与存档是否互相独立且可持久化。
- 游戏模块退出后，漫游是否没有残留 HUD、敌人、音频或输入状态。

## 九、站点构建、部署与资源管理

- `scripts/build-site.sh` 只组装运行时必需文件到 `_site/`：`index.html`、`signal.css`、根目录 `*.js`、`vendor/`、`models/`、`audio/`、`docs/games/sipailou-2058/credits.html`，构建为站内 `docs/credits-2058.html`。
- `.github/workflows/pages.yml` 在推送到 `main` 或手动触发时通过 GitHub Actions 部署到 GitHub Pages；需在仓库设置中把 Pages Source 设为 GitHub Actions。
- 所有路径使用相对路径，支持 `/seu/` 子路径和自定义域名；Hash 路由无需 SPA 回退。
- 资源原则：
  - 运行时资源优先压缩并以 GLB / MP3 / WebP 等形式存放；
  - 大型 `.blend`、视频和考证资料必要时移到 Releases、Git LFS 或外部对象存储，保持 `main` 精简；
  - 每个第三方模型、贴图、音频都要登记作者、来源、许可与改动说明，运行时展示的资产同步写入对应游戏的 `credits.html`（四牌楼 2058 为 `docs/games/sipailou-2058/credits.html`，构建时输出为站内 `docs/credits-2058.html`）；
  - 不把来源不明的照片、网页快照或原模型打包进仓库。

## 十、贡献流程

1. Fork 仓库并新建分支；
2. 启动本地服务器进行修改与验证；
3. 更新对应设计文档（校园内容改 `docs/campus/design.md` / `methods.md`，玩法内容改 `docs/games/<game-id>/`）；
4. 运行相关测试与站点构建自检；
5. 提交 Pull Request，说明改动、验证方式、素材来源与许可。
