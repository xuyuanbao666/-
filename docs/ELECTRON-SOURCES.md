# 不学英语 · 桌面运行库与源码

**Desktop runtime sources** · [v1.1.0 下载页](https://github.com/xuyuanbao666/buxue-english/releases/tag/v1.1.0) · [本版应用源码](https://github.com/xuyuanbao666/buxue-english/archive/62040a7b0cdee14704133f6a456bedb438e0ed3e.zip) · [组件声明](../buxue-english/THIRD-PARTY-NOTICES.txt)

## FFmpeg 和 Electron

不学英语 v1.1.0 的四个桌面包使用 Electron 45.5.0，包含独立的 FFmpeg 动态库。随包附带的 Chromium 声明列有 GNU LGPL 2.1 或更高版本。各源文件还适用上游列出的具体条款。请保留运行包中的 `LICENSE.electron.txt`、`LICENSES.chromium.html` 和对应的第三方声明。

These desktop builds use FFmpeg under the GNU Lesser General Public License version 2.1 or later. Preserve the component notices and the separate applicable terms. This project's license does not restrict replacement of the covered libraries or reverse engineering for debugging those changes. The original mobile and Web builds use different runtimes.

1. [FFmpeg 对应源码下载 / FFmpeg source archive](https://chromium.googlesource.com/chromium/third_party/ffmpeg/+archive/9db86ce5b5b454dfc96c435f9f0723012980c37f.tar.gz) · [源码树](https://chromium.googlesource.com/chromium/third_party/ffmpeg/+/9db86ce5b5b454dfc96c435f9f0723012980c37f/) · [上游版权与许可](https://chromium.googlesource.com/chromium/third_party/ffmpeg/+/9db86ce5b5b454dfc96c435f9f0723012980c37f/CREDITS.chromium) · [LGPL 2.1](https://www.gnu.org/licenses/old-licenses/lgpl-2.1.html)
2. [Electron 的 FFmpeg 补丁](https://github.com/electron/electron/tree/432a0b266147fa71bca3bbc1300746c9ace2340b/patches/ffmpeg) · [五个补丁的应用顺序](https://raw.githubusercontent.com/electron/electron/432a0b266147fa71bca3bbc1300746c9ace2340b/patches/ffmpeg/.patches) · [Chromium 补丁](https://github.com/electron/electron/tree/432a0b266147fa71bca3bbc1300746c9ace2340b/patches/chromium)
3. [Electron 45.5.0 源码](https://github.com/electron/electron/tree/432a0b266147fa71bca3bbc1300746c9ace2340b) · [DEPS](https://github.com/electron/electron/blob/432a0b266147fa71bca3bbc1300746c9ace2340b/DEPS) · [Chromium 156.0.8078.109](https://chromium.googlesource.com/chromium/src/+/refs/tags/156.0.8078.109/) · [Chromium DEPS](https://chromium.googlesource.com/chromium/src/+/refs/tags/156.0.8078.109/DEPS) · [Node.js v24.22.3](https://github.com/nodejs/node/tree/e63cab040c09d43ceef8cb35508c40044614e906)
4. [Electron 构建说明](https://github.com/electron/electron/blob/432a0b266147fa71bca3bbc1300746c9ace2340b/docs/development/build-instructions-gn.md) · [官方运行包](https://github.com/electron/electron/releases/tag/v45.5.0) · [FFmpeg 许可说明](https://ffmpeg.org/legal.html)

Chromium `156.0.8078.109` 的依赖表指定 FFmpeg 修订 `9db86ce5b5b454dfc96c435f9f0723012980c37f`。本次下载的 FFmpeg 归档 SHA-256 为 `045a1d3ec90afa7201009a25c09a6aa5e225debc57406a524e6f4bda638da071`。归档服务可能重新压缩同一修订。重建时请保留源码、补丁、配置、版权与校验记录。

## 四个平台的动态库 · Distributed files

每个应用包中的 FFmpeg 库及两份许可文件分别与同平台的 Electron 官方运行包逐字节核对。请以表格中的运行包作为对应版本。另行发布的 `ffmpeg-v45.5.0-*.zip` 与本表使用的文件不同。

| Platform | Bundled file | SHA-256 |
| --- | --- | --- |
| [win32-x64](https://github.com/electron/electron/releases/download/v45.5.0/electron-v45.5.0-win32-x64.zip) | `ffmpeg.dll` | `db2b0471b18b5a6c1fd8bc4041f25b1056fa7d86c884d4f14d5a04d3f8d0dbd0` |
| [darwin-arm64](https://github.com/electron/electron/releases/download/v45.5.0/electron-v45.5.0-darwin-arm64.zip) | `libffmpeg.dylib` | `f3fd14a0f823898dc36d97730a1f3fc03381db2fd20b8f8e0dee5fd7b2e9be03` |
| [darwin-x64](https://github.com/electron/electron/releases/download/v45.5.0/electron-v45.5.0-darwin-x64.zip) | `libffmpeg.dylib` | `95feea06c5c449dfface9a5a2f9ed14daaf9d17c268b40dac4e0e5a4ad0174d8` |
| [linux-x64](https://github.com/electron/electron/releases/download/v45.5.0/electron-v45.5.0-linux-x64.zip) | `libffmpeg.so` | `5b84456c27fdaf126845e5a40455512630e64cde153aef0ec2dd1c4656f80c61` |

## 重建与替换 · Rebuilding

请用上述 Electron 修订及对应的 Chromium 依赖，按该版本的流程同步源码并应用补丁。使用相同平台、架构和兼容的库接口构建 FFmpeg。请在应用副本中替换对应的动态库。Linux AppImage 可在解包后的应用目录中替换，macOS 应用改动后可能需要用自己的凭据重新签名。重新分发时应更新源码获取方式、补丁说明和校验值。

Use the exact Electron revision, Chromium checkout and patch set above. Build for the matching target and ABI. Replace the separate shared library in a working copy. For AppImage, use the extracted application tree. On macOS, signing may be needed after replacement. Distribute the applicable source, changes and notices with your own build as required.
