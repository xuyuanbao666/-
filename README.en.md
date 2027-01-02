<h1 align="center">Buxue English</h1>

<p align="center">Study due words first, then add new ones with flashcards, multiple choice and spelling practice.</p>

<p align="center">
  <a href="https://github.com/xuyuanbao666/buxue-english/releases/tag/v1.1.0">Get v1.1.0</a> &nbsp;·&nbsp; <a href="buxue-english/README.md">Data guide</a> &nbsp;·&nbsp; <a href="buxue-english/docs/platforms.md">Build guide</a> &nbsp;·&nbsp; <a href="README.md">简体中文</a>
</p>

<p align="center">
  <a href="https://github.com/xuyuanbao666/buxue-english/releases/tag/v1.1.0"><img src="docs/practice.png" width="87%" alt="A revealed flashcard with an example sentence and four review ratings."></a>
</p>

## Start a session

Choose **今日 → 开始今日练习**. The app schedules due cards before new words. Press Space to reveal a card and use keys 1–4 to rate it. You can also practice spelling or choose an answer from a list. The included six themed books contain 120 entries.

The intervals are 0, 1, 3, 7, 14, 30 and 60 days. Forgetting returns the card to today. A hard card moves back one step with a one-day minimum. A good or easy card moves forward one or two steps. Choice and spelling answers map to good or forgotten.

## Choose a download

The [release](https://github.com/xuyuanbao666/buxue-english/releases/tag/v1.1.0) includes checksums. Pick a build for your device.

| Platform | File or option |
| --- | --- |
| Web | Serve the web ZIP through a local server or HTTPS. Let the first visit cache the application |
| Windows / Linux | x64 EXE or x86-64 AppImage |
| macOS | Choose the Apple Silicon or Intel DMG. These builds are not notarized |
| Android | Test-signed APK |
| iOS / iPadOS | Use a hosted web version on a device. The ZIP is for the Xcode simulator only |

## Protect your progress

Export **JSON** in Settings before moving devices or clearing site data. CSV transfers vocabulary only. There is no cloud account. A UTF-8 vocabulary import accepts `en,zh,book,pos,example` with just the first two fields required.

## Run the web app

Use Node.js 22 or newer. From the repository root, enter the nested app directory. These commands run without third-party packages.

```sh
cd buxue-english
npm test
npm run serve
```

Open <http://127.0.0.1:8080/>. The front end uses JavaScript modules. See the [review engine](buxue-english/src/engine.mjs), [tests](buxue-english/tests/) and [platform build notes](buxue-english/docs/platforms.md).

## License

The original study engine, web app, desktop and mobile integration code and developer documentation are covered by the [MIT License](LICENSE).

Word lists, example sentences and imported learning materials are outside this software grant. Electron, Capacitor and other dependencies retain their respective licenses.

The [distribution notices](buxue-english/THIRD-PARTY-NOTICES.txt) cover Capacitor, Cordova and other components. The packager includes them in the output. Keep the separate Electron and Chromium notices when distributing desktop builds.

The [desktop source index](docs/ELECTRON-SOURCES.md) lists Electron, Chromium, FFmpeg, upstream patches and shared library checksums for the four v1.1.0 desktop packages.
