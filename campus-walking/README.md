# campus-walking · 漫步东南大学

开放校园的**第一等主模块**。没有任务、计时与敌人，提供第一人称校园漫步、25 个观景点、校园图、建筑志、大礼堂室内与老体育馆楼梯等体验。

- 入口：主菜单「漫步东南大学」或 `#/walk`
- 独立资源：`assets/audio/`（漫游配乐、雨声、校园广播、稳定提示音）、`assets/images/`（主菜单与文档静态截图）
- 复用共享内容：`../campus-common/`
- 工具：`tools/campus.py`（生成漫游配乐）
- 测试：`tests/test-walk.cjs`（模拟帧验证可走性、开门与上台；需要 Chrome 与 `playwright-core`）
- 详细设计文档：[docs/campus/design.md](../docs/campus/design.md)、[docs/campus/methods.md](../docs/campus/methods.md)

主模块自带渲染器、主循环、输入、界面、音频与设置（`oc.seu.campus.*`），退出时销毁自己的画布和监听器，返回主菜单。
