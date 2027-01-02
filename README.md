<h1 align="center">不学英语 · 单词练习簿</h1>

<p align="center">先复习今天到期的单词，再学新词。闪卡、选择题和拼写共用一份本地进度。</p>

<p align="center">
  <a href="https://github.com/xuyuanbao666/buxue-english/releases/tag/v1.1.0">下载 v1.1.0</a> &nbsp;·&nbsp; <a href="buxue-english/README.md">词库与备份</a> &nbsp;·&nbsp; <a href="buxue-english/docs/platforms.md">打包说明</a> &nbsp;·&nbsp; <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="https://github.com/xuyuanbao666/buxue-english/releases/tag/v1.1.0"><img src="docs/practice.png" width="87%" alt="练习页面翻开的单词卡，配有例句和四档反馈。"></a>
</p>

## 先练一张卡

打开「今日」并选择 **开始今日练习**。程序先安排到期单词，再补充新词。点「显示答案」或按空格翻面，按 `1` 到 `4` 评价记忆程度。也可以换成选择或拼写模式。

| 反馈 | 下次什么时候见 |
| --- | --- |
| 忘了 | 回到当天，继续复习 |
| 困难 | 往回一档，间隔至少一天 |
| 记得 | 前进一档 |
| 很熟 | 前进两档，最多到 60 天 |

复习间隔依次为 0、1、3、7、14、30、60 天，按设备本地日期计算。选择题和拼写答对按「记得」处理，答错按「忘了」处理。内置 6 本主题词书、120 个词条，可以在「词库」里添加自己的单词。

## 下载到哪台设备

从 [v1.1.0 发布页](https://github.com/xuyuanbao666/buxue-english/releases/tag/v1.1.0) 选择文件。页面提供 `SHA256SUMS.txt` 供校验。

| 设备 | 选择 | 注意 |
| --- | --- | --- |
| 浏览器 | `web.zip` | 解压后用静态服务器打开。首次联网缓存完成后可离线练习 |
| Windows | `win-x64.exe` | 适用于 x64 |
| macOS | `mac-arm64.dmg` 或 `mac-x64.dmg` | 分别对应 Apple Silicon 和 Intel，构建未公证 |
| Linux | `linux-x86_64.AppImage` | x86-64 架构 |
| Android | `android-test.apk` | 测试签名安装包 |
| iPhone / iPad | 已部署的 Web 版 | `ios-simulator.zip` 仅供 Xcode 模拟器，不能装到真机 |

## 词库与学习进度

在「设置」里粘贴 UTF-8 CSV 或 TSV。英文和中文为必填项，同一词书下相同英文与释义会去重。

```csv
en,zh,book,pos,example
make time,腾出时间,我的短语,phr.,I make time for reading on Sundays.
```

**换设备请导出 JSON 备份。** CSV 只迁移词库。学习进度、错词和收藏保存在当前设备，恢复前先保留目标设备上的记录。

## 从源码运行

使用 Node.js 22 或更新版本。从仓库根目录进入包含 `package.json` 的子目录。浏览器版无需安装第三方依赖。

```sh
cd buxue-english
npm test
npm run serve
```

访问 <http://127.0.0.1:8080/>。页面使用 ES 模块，请通过本地服务打开。原生打包需要额外依赖，详见 [各平台构建与签名](buxue-english/docs/platforms.md)。

[复习算法](buxue-english/src/engine.mjs) · [内置词书](buxue-english/src/words.mjs) · [使用与备份指南](buxue-english/README.md) · [测试](buxue-english/tests/)

## 许可范围

本项目的原创应用代码和开发文档采用 [MIT 许可证](LICENSE)，涵盖复习算法、网页、桌面与移动端适配代码。

词库、例句和导入的学习材料与程序代码分开管理。MIT 许可不单独授权复用这些内容。Electron、Capacitor 及其他依赖沿用各自的许可。

[移动端和桌面端声明](buxue-english/THIRD-PARTY-NOTICES.txt) 列出 Capacitor、Cordova 等组件的许可。打包时会复制到输出目录。分发桌面版时也请保留程序自带的 Electron 和 Chromium 声明。

[桌面运行库源码表](docs/ELECTRON-SOURCES.md)列出 v1.1.0 所用的 Electron、Chromium、FFmpeg、上游补丁和四个平台的动态库校验值。
