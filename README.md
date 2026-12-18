# Mimo · 口袋音乐伙伴

**[打开网页版，手机和电脑均可体验](https://mimo-pocket-music.cjx3619799731.chatgpt.site/)**

戴上耳机，和像素猫糯米听一首歌。记录此刻的心情，或完成一次喝水打卡，就能看到伙伴的回应与成长。

[![Mimo 桌面端，点击打开演示](reports/images/desktop.png)](https://mimo-pocket-music.cjx3619799731.chatgpt.site/)

[手机界面](reports/images/390.png) · [右侧设置抽屉](reports/images/drawer.png) · [使用说明](src/README.md)

## 快速启动

- 下载项目后双击 `docs/index.html`。静态版在浏览器内运行，导入的歌曲和个人记录留在本机。
- 如需演示跨设备会员激活，安装 Python 3.9 或更新版本，运行 `python src/server.py --lan --open`。仅在可信网络使用。所有订单均为模拟，不扣费。
- 修改源码后运行 `python src/build.py` 重建静态版和本地服务版。运行 `python src/smoke.py` 验证设备绑定、订单和会员状态。

这是消费电子产品的交互原型。真实 MP3 主板适配、休眠唤醒、硬件蓝牙和真实支付需要后续验证。
