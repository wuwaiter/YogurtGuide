# YogurtGuide

優格製程筆記（Yogurt Process Notes）：以優格種類、菌種與製法為軸，記錄可對照、可重複的發酵實驗。

- 正式網站：https://yogurtguide.wuwaiter.com/
- Android App：用 Capacitor 包同一個網站，多了「我的紀錄」、發酵提醒、Google Drive 備份

規則看 [AGENTS.md](AGENTS.md)，App 規格看 [md/AppPlan.md](md/AppPlan.md)，版本紀錄看 [md/Version.md](md/Version.md)。

## 資料在哪

| 路徑 | 用途 |
|------|------|
| `src/content.config.ts` | Content Collections 欄位與驗證 |
| `src/content/cultures/*.md` | 優格與相關發酵文化 |
| `src/content/methods/*.md` | 製法 |
| `src/content/batches/*.md` | 批次實驗 |
| `src/content/glossary/*.md` | 詞彙 |
| `src/content/market-yogurts/*.md` | 市售優格 |
| `src/content/powders/*.md` | 發酵菌粉 |
| `src/content/additives/*.md`、`src/content/foods/*.md` | 添加物與搭配食物 |
| `src/content/overnight-oats/*.md` | 隔夜燕麥 |
| `src/data/numbered-strains.ts` | 編號菌株 |

頁面在建置時讀 Markdown。`data/*.sqlite` 是批次的查詢副本，不進版控，頁面也不讀它；要用時執行 `npm run batch:sqlite` 從 Markdown 重建。

## 程式在哪

| 路徑 | 用途 |
|------|------|
| `src/pages/records/`、`src/lib/records/` | 我的紀錄（只在 App）：儲存、發酵建議、提醒、備份、發布到網站 |
| `src/pages/start/`、`src/lib/tonight.mjs` | 今晚做一杯 |
| `src/lib/favorites.mjs` | 常用菌粉 |
| `src/lib/live-update.mjs` | App 內容更新 |
| `worker/` | Cloudflare Worker：天氣、App 網頁包 |
| `android/` | Android 專案 |

## 本地開發

需要 Node.js 22.12 或更新。

```sh
npm install
npx astro dev --background
```

背景伺服器可用 `npx astro dev status`、`npx astro dev logs`、`npx astro dev stop` 管理。
本機網址是 `http://localhost:4321/YogurtGuide/`。`YogurtGuide` 的大小寫要一致。

## Android App

需要 JDK 21（設好 `JAVA_HOME`）與 Android SDK（路徑寫在 `android/local.properties` 的 `sdk.dir`）。

| 指令 | 用途 |
|------|------|
| `npm run app:sync` | 建置 App 版網頁並同步到 `android/` |
| `npm run app:debug` | debug APK，開發用 |
| `npm run app:release` | 正式簽章 APK，安裝到手機用這個 |
| `npm run app:bundle` | 上架用 AAB |

正式簽章需要 keystore 與 `android/key.properties`，兩者都不進版控。
只有原生改動（外掛、權限、圖示）才要重裝 APK，並把 `src/config/platforms.ts` 的 `nativeBuild` 加 1。其他改動合併後 App 會自己更新。

## 檢查與部署

`npm install` 會裝上 Git hook。

1. `git commit` 會跑 `npm run test:ci`。失敗就不能 commit。
2. `git push` 會跑 gitignore 檢查與安全掃描。失敗就不能 push。
3. 改動要開 PR，GitHub Actions 的 CI（`ci.yml`）與 Cloudflare 的預覽建置都通過才能合併到 `main`。合併後 Cloudflare 用自己的 Git 連線建置（`npm run check:deploy`）並部署到正式網址。正式網站只有 Cloudflare，2026-11-27 起不再部署 GitHub Pages。
4. `check:deploy` 最後會建 App 版網頁包，放在正式網站的 `/app-bundle/`。Android App 在啟動、從背景回來、首頁下拉時檢查 `latest.json`，有新版就在背景下載，顯示「有新內容，點這裡更新」。點了立刻換上，沒點就下次開 App 換上，不必重裝。
5. `deploy.yml` 最後的 `verify-cloudflare` 每分鐘讀一次正式網站的 `/build.json`，最多 15 分鐘。裡面的 commit 和這次 push 不同就失敗，代表 Cloudflare 可能沒收到 push。

畫面測試用 Playwright：先跑 `npm run check:deploy`，再跑 `npm run test:e2e`。第一次要先執行 `npx playwright install chromium`。CI 也會跑。

不要把 Cloudflare API token 放進 GitHub。部署結果看 GitHub 的 Actions，以及 Cloudflare 的 Workers 建置紀錄。
