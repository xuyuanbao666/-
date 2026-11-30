# 全平台构建与验收

全平台版是 Web/PWA、Electron 桌面端与 Capacitor 原生移动端，不是把 PWA 当成 Android/iOS 安装包。各端共用词库、复习算法、练习、统计和设置。应用打包内置内容，学习无需登录、后端或在线词典。每个应用容器／浏览器的记录独立；导出 JSON 备份后可在另一端恢复。

| 目标 | 构建产物 | 分发说明 |
| --- | --- | --- |
| Web / PWA | `dist-web/` | 通过 localhost 或 HTTPS 使用；支持浏览器安装和离线缓存 |
| Windows x64 | NSIS `.exe` | 无代码签名的测试构建，系统可能提示未知发布者 |
| macOS Apple 芯片与 Intel | 分开的 `.dmg` | 测试构建，不含 Developer ID 和公证 |
| Linux x64 | `.AppImage` | 常见 x86-64 发行版测试包，部分环境需要 FUSE |
| Android 7.0+ | `app-debug.apk` | 测试签名，可在测试设备侧载；Google Play 需要正式签名的 AAB |
| iOS / iPadOS | iOS Simulator `.app` ZIP | 模拟器产物，不是可安装到 iPhone 的 IPA；真机与 TestFlight 需用 Xcode 签名和对应证书 |

## 开发机：Node.js 22 或更高版本

在 `buxue-english/` 中执行。Web 和单元测试不需要安装依赖：

```sh
npm test
npm run build:web
npm run serve
```

原生开发先运行 `npm ci`。依赖版本与完整性固定在 `package-lock.json`。不需要在仓库中保存账号、密钥或 SDK 路径。

### 桌面端

在相应目标系统上运行构建；不自动向 GitHub Releases 上传：

```sh
npm run desktop
npm run build:desktop -- --win nsis --x64
npm run build:desktop -- --mac dmg --arm64
npm run build:desktop -- --mac dmg --x64
npm run build:desktop -- --linux AppImage --x64
```

输出到 `release-desktop/`。桌面从打包内的专用本地源加载，不访问远程页面，不开 Node 桥、弹窗或浏览器权限。

### Android

需要 JDK 21、Android SDK 36、Build Tools 36.0.0。安装 Android Studio 或相关 SDK 工具，配置 `ANDROID_HOME`。先同步生成固定版本的原生模板和内置内容：

```sh
npm run mobile:android
cd android
./gradlew :app:assembleDebug
```

Windows 用 `gradlew.bat :app:assembleDebug`。应用包名为 `com.buxueenglish.study`。APK 位于 `app/build/outputs/apk/debug/app-debug.apk`。

### iOS / iPadOS

使用 macOS、Xcode 26 或更新版本及 iOS Simulator runtime：

```sh
npm run mobile:ios
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath ios-build \
  CODE_SIGNING_ALLOWED=NO build
```

可在 Xcode 打开 `ios/App/App.xcodeproj`，选 iPhone 或 iPad 模拟器运行。本项目不包含 Apple 证书、团队配置或商店发布凭据。准备上架时还应核对原生插件的隐私清单、签名和应用审核要求。

## 可复现原生工程

`npm run mobile:android` 与 `npm run mobile:ios` 用锁定的 Capacitor 模板生成或同步工程，应用统一图标与版本号。生成的 `android/`、`ios/`、安装包和本机设置都不提交；共享代码、原生桥、平台配置、生成功能及流水线会提交。移动端导出打开系统分享表，选择“保存到文件”或其他目的地；不自动发送。英语发音来自操作系统。

GitHub Actions 的“全平台构建”任务只做构建和上传对应的测试产物，不打标签、不自动发版，不修改仓库。真实设备安装、系统语音、备份文件选择器和商店验收仍需在对应平台实测。
