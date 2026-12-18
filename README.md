# [Mimo · 口袋音乐伙伴](https://mimo-pocket-music.cjx3619799731.chatgpt.site/)

**[▶ 打开在线演示](https://mimo-pocket-music.cjx3619799731.chatgpt.site/)**　 ·　 **[下载完整源码 ZIP](https://github.com/xiaojinpeng060813/waibaoxiangmu12.18/raw/refs/heads/main/downloads/Mimo-Source.zip)**　 ·　 [项目报告 PDF](reports/Mimo-Report.pdf)　 ·　 [使用说明](reports/usage.md)　 ·　 [测试报告](reports/validation.md)

Mimo 是一款带屏音乐播放器的交互原型。用户可以一边听歌，一边和像素猫「糯米」互动、记录心情、完成习惯打卡。电脑和手机浏览器均可打开，支持中文与英文。

[![点击打开 Mimo 网页版](reports/images/desktop.png)](https://mimo-pocket-music.cjx3619799731.chatgpt.site/)

[下载 52 秒演示视频](https://github.com/xiaojinpeng060813/waibaoxiangmu12.18/raw/refs/heads/main/reports/Mimo-Walkthrough.mp4)　 ·　 [手机界面](reports/images/390.png)　 ·　 [右侧抽屉](reports/images/drawer.png)　 ·　 [项目源码](src/)

## 第一次体验

1. 在首页点播放，再切到「功能」。音乐会继续播放。点「答案之书」翻一页，收藏喜欢的句子。
2. 回首页选择心情，试试「抱抱我」。在「今日任务」完成一次喝水打卡，默认演示档案会升到 2 级。
3. 到「我的」领取成就奖励、兑换耳机配色。右上角菜单可生成分享二维码，也可以切换语言或重置演示进度。

## 三种打开方式

| 目的 | 操作 | 数据和权限 |
| --- | --- | --- |
| 对外展示 | [在线打开](https://mimo-pocket-music.cjx3619799731.chatgpt.site/) | 无需安装，进度按浏览器保存 |
| 离线演示 | 下载并解压源码包，双击 `docs/index.html` | 音乐、图形与脚本均已内嵌，会员本机模拟 |
| 两台设备演示扫码激活 | 在项目根目录运行 `python src/server.py --lan --open` | Python 3.9+，SQLite 保存模拟授权，仅限可信局域网 |

GitHub 文件浏览页会展示 HTML 源码。要直接体验，请点顶部的在线演示链接。在线版由 Sites 独立托管，GitHub 的提交不会自动同步到该网址。

## 开发和验收

普通运行无需 npm。建议先运行下面两条命令。详细的测试环境与可选浏览器用例见[测试报告](reports/validation.md)。

```bash
python src/build.py
python src/smoke.py
```

| 路径 | 内容 |
| --- | --- |
| [src/](src/) | 可编辑的前端、原始音乐、音频生成程序、Python 服务、启动脚本和依赖许可 |
| [docs/](docs/) | 可直接发布的静态站点，保留子路径的分享二维码 |
| [reports/](reports/) | 项目报告、说明、测试记录、界面截图与视频 |
| [tests/](tests/) | 静态网页自动化测试 |
| [downloads/](downloads/) | 完整交付包与 SHA-256 校验值 |

这是网页交互原型。会员不会实际扣费，硬件状态为模拟。生日和人格信息用于趣味匹配。真实主板、音频驱动、低功耗和 BLE / 蓝牙音频能力仍需结合设备验证。
