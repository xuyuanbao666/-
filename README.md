# 不学英语 · 单词练习簿

每天先复习到期词，再学新词。内置 6 本主题词书、120 个词条，支持自建词库、翻卡、选择题和拼写练习。无需账号，进度保存在当前设备。

**[下载 v1.1.0](https://github.com/xuyuanbao666/-/releases/tag/v1.1.0)** · [使用与备份](buxue-english/README.md) · [平台和签名说明](buxue-english/docs/platforms.md)

| 平台 | 选择哪个包 |
| --- | --- |
| Web / PWA | Web ZIP，解压后通过本地服务器或 HTTPS 访问 |
| Android | APK 测试包 |
| Windows | x64 EXE |
| macOS | 按 Intel 或 Apple Silicon 芯片选择 DMG |
| Linux | AppImage |
| iOS / iPadOS | 构建产物仅供模拟器使用，真机可用 Safari 打开已部署的 Web 版 |

## 第一次练习

![在本地练习中翻开单词卡，查看例句和四档反馈](docs/practice.png)

从「今日」开始，翻卡后按记忆程度评分。可以用空格翻面、数字键 1–4 选择。答错的单词会进入复习队列。到「统计」查看最近七天的学习量。

换设备前先在「设置」导出 **JSON 进度备份**。CSV 仅包含词库，不含复习记录。

## 本地运行

需要 Node.js 22 或更新版本。在仓库根目录运行

```sh
cd buxue-english
npm run serve
```

打开 <http://127.0.0.1:8080/>。第一次使用时等页面加载并缓存完成，再离线练习。
