# 开放校园 · 东南大学

**Open Campus · SEU** ｜ 四牌楼校区 ｜ 所属组织：[开放校园 open-campus-game](https://github.com/open-campus-game)

「开放校园」是一个以真实校园布局与建筑为底座的 3D 开放世界项目。本仓库是其中的**东南大学四牌楼校区**：纯静态网页、无需安装，浏览器打开即可漫步，也可以进入附加在校园上的独立游戏模块。

[🎮 在线试玩](https://open-campus-game.github.io/seu/) · [🚶 直接漫步](https://open-campus-game.github.io/seu/#/walk) · [🏛️ 大礼堂](https://open-campus-game.github.io/seu/#/walk/hall) · [🌳 校园俯瞰](https://open-campus-game.github.io/seu/#/walk/overview)

![大礼堂建模](docs/campus/images/auditorium.jpg)

![大礼堂观众厅与舞台](docs/campus/images/auditorium-interior.jpg)

## 一、玩法与未来扩展

首页选择「开始漫步」进入主模块。校园游戏可以单独启动，有多款时可用左右箭头浏览，或打开「全部游戏」直接选择。

### [开放校园本体](https://open-campus-game.github.io/seu/#/walk)

- **自由漫步**：第一人称走过南大门、梧桐道、大礼堂、孟芳图书馆、中大院、健雄院、金陵院、前工院、西操场、老体育馆与东门、西门，没有强制任务、收集物和计时。
- **可进入的空间**：大礼堂门厅、观众厅与舞台，前工院内院及廊下步道，老体育馆两侧楼梯与门廊。
- **校园体验**：25 个观景点、校园图（`M`）、建筑志（`E`）、俯瞰（`B`）、校园广播与漫游配乐；支持键鼠和手机触屏。
- **校园即底座**：建筑、道路、围墙、景观、光影与声音都按从整体到局部的设计组织，可继续补充室内、建筑、年代与季节。详见[开放校园 · 东南大学总体设计方案](docs/campus/design.md)与[设计方法](docs/campus/methods.md)。

### 校园游戏

#### [决战四牌楼：2058](https://open-campus-game.github.io/seu/#/games/sipailou-2058)

- 约 5 分钟的第一人称科幻战役：从南大门出发，经梧桐道进入前工院与西操场两条支线，收集两枚钟芯后登上大礼堂舞台迎战「黑钟」。
- 三件装备、多种敌人与三阶段终战；支持键鼠、纯键盘与手机横屏，带分段重试、图鉴、画质分级与独立音量设置。
- 完整设计见[四牌楼 2058 设计文档](games/sipailou-2058/README.md)。

#### [四牌楼：失控的装甲](https://open-campus-game.github.io/seu/#/games/campus-armor)

- 四段连续第三人称装甲战役。驾驶野牛守住大礼堂，在西操场救援灰狼，护送它归队，最后到南门对接解除封控，途中不弹关卡菜单。
- 开场运镜与对讲字幕、可移动并还击的敌车、灰狼蓝色双箭头识别标记、南门对接区、炮塔瞄准与可破坏砖墙；支持键鼠和手机触屏，带章节选择、检查点、战损表现、原创分轨配乐与音乐开关。
- 完整设计见[失控的装甲设计文档](games/campus-armor/README.md)。

### 未来还能做什么

游戏只是校园的附加模块，这座校园本身还能长出不少玩法：RPG 校园生活、校史剧情、解谜寻宝等。

每个新模块都可以是独立的微应用，直接复用共享的校园内容，自己带渲染、操控、界面和资源，退出后不打扰漫步。具体想法和接入方式见[游戏模块总览](games/README.md)。

## 二、如何贡献

欢迎一起建设这座开放校园，任何形式的贡献都可以：

- **建筑与史料核对**：修正比例、立面、道路、年代与标牌，提供可公开使用的依据；
- **模型与材质精修**：在 Blender 中细化建筑、室内与景观；
- **漫游与性能**：触控、加载速度、移动端与 Safari 优化；
- **新游戏模块**：基于校园底座制作 RPG、剧情、解谜等主题玩法；
- **声音、文本与文档**：配乐、环境声、广播、文案与设计文档。

本地运行（需要支持 WebGL 2 的浏览器，无需 `npm install`）：

```bash
git clone https://github.com/open-campus-game/seu.git
cd seu
python3 scripts/serve.py
# 打开 http://127.0.0.1:8769/
```

参与流程、测试命令与代码约定见 [CONTRIBUTING.md](CONTRIBUTING.md)。文档导航见 [docs/README.md](docs/README.md)。

项目代码采用 [MIT License](LICENSE)。第三方模型、合成广播和南门字牌的授权范围见[素材来源与许可](NOTICE.txt)。本项目是社区开源项目，与东南大学官方无关。
