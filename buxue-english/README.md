<h1 align="center">不学英语 · 应用开发与数据指南</h1>

<p align="center"><a href="../README.md">项目与下载</a> · <a href="../README.en.md">English guide</a> · <a href="docs/platforms.md">原生打包</a> · <a href="tests/">测试源码</a></p>

这个目录是实际的应用根目录，包含 `package.json`、本机服务器、学习算法和平台入口。下面所有命令都在**当前目录**执行。如果你刚克隆了项目，先从仓库根目录运行一次 `cd buxue-english`。

## 运行浏览器版

Node.js 22 及以上可以直接运行测试和本地站点，无需先安装桌面或移动端依赖。

```sh
npm test
npm run serve
```

打开 <http://127.0.0.1:8080/>，等页面和离线缓存首次加载完成。应用通过 ES 模块加载资源，直接双击 `index.html` 会受到浏览器限制。服务只监听本机地址，用 `Ctrl + C` 停止。

## 选择打包目标

| 目标 | 命令 | 结果或后续步骤 |
| --- | --- | --- |
| Web / PWA | `npm run build:web` | 生成 `dist-web/`，可部署到 HTTPS 站点 |
| Electron | `npm run desktop` | 先生成桌面资源，再启动 Electron |
| Android | `npm run mobile:android` | 同步 Capacitor 项目，按平台说明在 Android Studio 构建 |
| iOS / iPadOS | `npm run mobile:ios` | 在 macOS 上准备 Xcode 和对应 SDK |

打包前运行 `npm ci` 安装锁定依赖。不同系统对应的安装包、签名和模拟器限制见 [平台说明](docs/platforms.md)。移动浏览器也可以从支持 PWA 的 HTTPS 站点添加到主屏幕。

## 使用与数据

| 页面 | 可以做什么 |
| --- | --- |
| 今日 | 设定每日独立单词目标，查看到期词与连续学习天数 |
| 练习 | 英译中、中译英、选择和拼写。空格翻面，数字键 1–4 评分或选择 |
| 词库 | 在 6 本主题词书的 120 个词条中搜索，收藏错词或编辑自定义条目 |
| 统计 | 查看正确率、已掌握词条和最近七天学习量 |
| 设置 | 调整主题，导入词条，迁移和备份本地进度 |

语音来自设备提供的服务。可用语音因设备和浏览器而异。

## 导入词库和安全备份

粘贴或选择 UTF-8 CSV、TSV 文件。可选表头使用 `en,zh,book,pos,example`，英文与释义必填。词书为空时归入「自定义」。

```csv
en,zh,book,pos,example
make time,腾出时间,我的短语,phr.,I make time for reading on Sundays.
```

同一词书中英文与释义相同的词条会去重。**CSV 只含词库。换设备或清理浏览器数据前请导出 JSON 进度备份。** 恢复时先检查数据格式，再确认覆盖。

内置词书的分组、释义简写和例句为项目原创。A1–B2 只表示参考难度。导入自己的词库前请确认有相应的使用和分享权利。此版本不为导入内容另行授权。

## 复习算法

[引擎](src/engine.mjs) 采用 0、1、3、7、14、30、60 天七档间隔。「忘了」回到当天，「困难」回退一档且至少间隔一天，「记得」前进一档，「很熟」前进两档。选择与拼写答对按「记得」处理，答错按「忘了」处理。间隔达到 30 天计入已掌握。日期取设备本地时间，跨设备需手动迁移。

## 维护时要核对的文件

- [词书](src/words.mjs) 的条目 ID 对应已有学习记录，添加内容时不要重用旧 ID。
- [界面](src/app.mjs) 负责训练、表单和持久化。[本机服务器](serve.mjs) 使用静态文件白名单。
- [安装清单](manifest.webmanifest) 和 [离线缓存](sw.js) 需要覆盖新增资源，发布更新时同步调整缓存版本。
- [测试目录](tests/) 覆盖复习规则、导入导出、离线资源和平台配置。
