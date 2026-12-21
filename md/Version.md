# Version History


## v0.26.5 — 2026-12-21

### Changes
- 菌粉頁補菌種：照外袋背面照片抄錄。優比特 300億、500億和 100菌是同一份名單 (12 個菌種、100 株)；川秀 100菌補上 23 個菌種，看不清的編號不補；優比特 50菌只拍到配料表後半段，在 strainGap 註明。
- 上網補資料 (只收規格對得上的來源)：川秀 30菌照官網規格表補 22 個菌種、配料與包裝；川秀酸奶引子40菌補 43°C；佰生優 10菌型、兒童養護型、納豆菌粉、66菌補價格；佰生優 10菌型補一則買家心得。其餘缺口這次找不到可靠來源，維持原狀。
=======
## v0.26.4 — 2026-12-17

### Changes
- 新增批次 b_Yogurt_20261216（12/16 優比特500億 菌粉，只用戀職人全脂鮮奶 750ml，42°C、室溫 22°C，發酵 5h30m、冷藏 15h30m；凝乳 7、酸度 9、凝固型，OK）：發酵時間短，成品偏攪拌型的滑順口感、中間有塊狀，濃郁又不酸，適合拿來做隔夜燕麥優格。

## v0.26.3 — 2026-12-15

### Changes
- 全站的全形括號「（）」和斜線「／」改成半形「()」「/」，例如「最好的一次（凝乳／酸度）」改成「最好的一次 (凝乳/酸度)」；前面接文字時補一個空格。範圍是頁面、元件、內容 Markdown 與測試，其它符號先不改；`md/` 文件不改。批次時數的解析改成讀半形括號（`src/lib/batch-insights.mjs`）。

## v0.26.2 — 2026-12-15

### Changes
- 新增批次 b_Yogurt_20261213（12/13 優比特100菌 菌粉，42°C、室溫 22°C，發酵 8h15m、冷藏 19h15m；凝乳 9、酸度 7、凝固型，OK）：客服說 77菌／100菌是低酸型，但實際都有微微明顯的酸感；凝乳每次都很完整。

## v0.26.1 — 2026-12-13

### Changes
- 批次頁「菌種整理」：欄名改成「最好的一次（凝乳／酸度）」，內容從「2026/11/01：42°C、8h，凝乳 9＋酸度 8」縮成「9/8 (2026/11/01、8h)」，分數放最前面、不換行比較好比較。

## v0.26.0 — 2026-12-12

### Changes
- 批次命名改成 `b_Yogurt_日期`（例如 `b_Yogurt_20261212`）：檔名、網址 `/batches/b_Yogurt_日期/`、照片資料夾 `public/batches/b_Yogurt_日期/` 一致，之後可以和泡菜、酸種等其他發酵分開。全部 35 筆都改名，id 保留大小寫（`src/content.config.ts` 的 `generateId`）。
- 舊網址（`/batches/b001-baseline/` 這類、舊照片路徑）用 `public/_redirects` 301 轉到新網址，已分享的連結不會失效。

## v0.25.3 — 2026-12-12

### Changes
- 新增批次 b_Yogurt_20261212（12/12 優比特77菌 菌粉，42°C、室溫 24°C，發酵 7h30m、冷藏 11h30m；凝乳 9、酸度 8、凝固型，OK）：包裝標示 8–12 小時、低酸型，這次 7.5 小時就凝乳完整，酸度比 12/09 那批不明顯。
- 新增批次 b_Yogurt_20261209（12/09 優比特100菌 菌粉，42°C、室溫 24°C，發酵 8h20m、冷藏 8h；凝乳 9、酸度 7、凝固型，OK）：牛奶先加溫後發酵時間變短，8.5 小時就凝乳完整，比包裝標示的 8–12 小時短；包裝寫低酸，但這次酸度略明顯。

## v0.25.2 — 2026-12-08

### Changes
- 菌粉頁：優比特 77菌、100菌補上包裝正反面照片，以及外袋背面標示的內容物、發酵溫度（42°C）、發酵時間（8–12 小時）、菌株清單（77菌 9 個菌種共 77 株，100菌 12 個菌種共 100 株，照配料表抄錄）。

## v0.25.1 — 2026-12-07

### Changes
- 新增批次 b032（12/02 川秀60菌 菌粉，42°C、室溫 23°C，發酵 6h50m、冷藏 13h30m；凝乳 8、酸度 8、凝固型，OK）：天冷後先把牛奶加溫到 40 度左右，失敗明顯減少，發酵時間也比夏天短，7 小時凝乳完整但還不夠紮實、微酸。
- 新增批次 b033（12/05 優比特500億 傳代第 1 次 60ml，42°C、室溫 26°C，發酵 5h50m、冷藏 14h30m；凝乳 9、酸度 7、凝固型，OK）：放進小冰箱前先把牛奶加溫，成功率和發酵時間都比較穩定，紮實度好、微酸，下次試 5.5 小時。

## v0.25.0 — 2026-12-04

### Changes
- 評分規則改版（站主批次與 App「我的紀錄」一起）：酸度改成和凝乳一樣的評分，滿分 10、越高越好，太酸給低分；凝乳、酸度都要 6 分以上才算成功（OK），任一項 5 分以下是 NG。總分與「最好的一次」改成凝乳＋酸度。
- 質地從分數改成三種類型：凝固型（Set）、攪拌型（Stirred）、飲用型（Drink），新欄位 `textureType`。
- 現有 31 筆批次換算：酸度＝10 − 舊值（舊的「越高越酸」），NG 批次的酸度維持 0；質地全部先填凝固型，舊的質地分數移到總評文字最後。換算後有 11 筆會從 OK 變 NG，站主逐筆看過總評後改分：b005、b006、b007、b026 沿用舊分數（早期的酸度分數其實是「表現好不好」，總評也寫不酸）；b011、b012、b013、b022 從 5 改成 6（總評寫可接受）；b003、b004 的總評沒提酸度，b008 總評寫「已達可接受的上限」，這 3 筆先給 6。最後這 11 筆都維持 OK。
- App 的紀錄格式升到 schemaVersion 2：讀出舊紀錄時自動換算酸度、拿掉質地分數；畫面的酸度說明、質地改成下拉選單，並顯示 OK／NG。發酵建議改成「酸度 4 分以下（偏酸）少 1 小時」。
- 本機 SQLite（`batch:sqlite`）多 `result`、`texture_type` 兩欄。

## v0.24.0 — 2026-12-01

### Changes
- 全站改成「實驗室數據風」，淺色、深色兩套（版面相同只換顏色）：配色集中在 `src/styles/global.css` 的變數，只有一個重點色（淺色 #c4440f、深色 #ff6a2b；淺色版原本選 #e5531a，白字對比只有 3.76:1，改深一點過 WCAG AA）。卡片與表格用 1px 細框、數字等寬，NG 一律灰色。
- 字體：標題與品牌字 Space Grotesk、數字 IBM Plex Mono、中文用系統字；移除 Fraunces、Manrope、Rock Salt（授權頁同步）。
- 新 logo：小號寬口梅森瓶（`src/components/BrandMark.astro`），品牌字改成小寫 yogurtguide。favicon、分享預覽圖 `public/brand/og.png`、App 圖示與開啟畫面都換掉，用 `node scripts/brand-assets.mjs` 重新產生。
- 首頁改版：Ferment with data.、成功次數／常用溫度／發酵時數、最近 16 批凝乳趨勢線、最新批次。批次實驗頁加資料摘要，OK／NG 標籤改成短字。
- 淺色／深色：網站跟著系統；App 設定頁可選「跟隨系統／淺色／深色」（`src/lib/theme.mjs`）。App 改成畫到狀態列底下，狀態列圖示用 Capacitor 8 內建的 SystemBars 跟著換色。
- 開啟畫面一律深底、App 圖示深底；原生資源有變，`nativeBuild` 改為 6，手機要重裝。
- 修正：批次單筆的 field note 在手機上原本擠成兩欄、數值被切掉（手機版規則寫在基本規則前面，沒有生效）。
- Playwright 淺色、深色各跑一次，並檢查主要文字對比 ≥ 4.5:1。

## v0.23.3 — 2026-11-27

### Changes
- 拿掉 GitHub Pages，正式網站只剩 Cloudflare：`deploy.yml` 刪掉建置、上傳與部署 GitHub Pages 的 job，以及 `pages: write`、`id-token: write` 權限；只留 `verify-cloudflare`（合併後確認正式網站換成這次的 commit），workflow 改名「Verify production」。AGENTS.md、README、astro.config.mjs、cicd／git-commit skill 的說明一併更新。合併後到 GitHub 的 Settings → Pages 按「Unpublish site」。

## v0.23.2 — 2026-11-27

### Changes
- CI 只在 PR 與手動觸發時跑（拿掉 push 觸發）：每個改動原本 push、PR 各跑一次，重複了；main 已設定必須走 PR、`check` 與 Cloudflare 建置都過才能合併。

## v0.23.1 — 2026-11-27

### Changes
- 新增批次 b031（11/24 川秀60菌，45°C、室溫 21°C，發酵 10h、冷藏 10h；凝乳 9、質地 9、酸度 3，OK）：凝乳完整、上中下一致、質地絲滑。

## v0.23.0 — 2026-11-26

### Changes
- Android 返回鍵：側邊選單、第一次開啟的引導、全螢幕看圖打開時，返回鍵先關掉它們，不再直接離開頁面；都沒有才回上一頁，第一頁就離開 App。登記方式在 `src/lib/back-stack.mjs`。
- 版本號唯一來源：Android versionName 改讀 `md/Version.md` 最上面那一筆、versionCode 改讀 `platforms.ts` 的 `nativeBuild`（build.gradle 不再寫死）；package.json 拿掉版本號；`build.json` 多 `version`，App 設定頁的內容版本顯示成「v0.23.0（commit）」。
- App 資料存放與備份（記在 `md/AppPlan.md` 第 3 階段）：Drive 備份只上傳使用者紀錄的 SQLite 檔；站主批次、網頁內容、天氣都在 Cloudflare，重新下載即可。設定要不要一起備份、照片怎麼備份，待決定。

## v0.22.0 — 2026-11-26

### Changes
- 天氣改用 MET Norway（挪威氣象局，NLOD 2.0／CC BY 4.0，可商用）：Open-Meteo 免費版不能商用。一個城市一個請求，Worker 改成每小時抓一組（共 3 組，每組 24 個城市，低於 Workers 免費方案 50 個對外請求），每個城市每 3 小時更新，符合 MET 的頻率限制；帶識別用 User-Agent。6 小時間隔的時段用線性內插成每小時。weather.json 格式不變，App 不用改。出處改成「Data from MET Norway」。
- Live Update 加簽章：App 內建公鑰，建置時用私鑰簽 zip 與每個檔案（`signatures.json`，Worker 回 `X-Signature`）；`check:bundle` 用公鑰驗。私鑰只在 Cloudflare 建置變數。
- 移除 local-notifications 外掛帶的 `SCHEDULE_EXACT_ALARM` 權限（發酵提醒用一般鬧鐘就夠，Google Play 限制精準鬧鐘）。
- 以上兩項是原生改動：`nativeBuild`、`versionCode` 改為 5，手機要重裝 APK。
- 隱私權頁：照片、收藏、Google Drive、iOS 標成「之後會加」。
- `data/*.sqlite` 不再進版控。
- 本機建置有未 commit 的改動時，`build.json` 的 commit 加上 `-dirty`。
- 加 Playwright 網頁畫面測試（`e2e/`，17 個），CI 會跑。

## v0.21.0 — 2026-11-25

### Changes
- 包裝圖改用「滑動＋點開放大」：拿掉 StPageFlip 翻書效果（實際看起來廉價），改成 Embla Carousel 左右滑、兩側露出前後張，點圖用 PhotoSwipe 全螢幕放大、可兩指縮放。網站與 App 一致；兩個套件都是 MIT，授權頁已更新。只有 2 張圖時也置中（`containScroll: false`，到頭／到尾那側留白）。元件介面不變（`src/components/PackShots.astro`），菌粉頁、市售優格頁不用改。

## v0.20.0 — 2026-11-24

### Changes
- App 版面：頁首改成左上「三條線」＋品牌，所有頁籤、設定、使用說明都移到點開的側邊選單（`src/components/AppDrawer.astro`）；頁尾不再放設定。App 的首頁改為「我的紀錄」（App 版 `index.html` 只轉址），下拉檢查更新也移到「我的紀錄」。網站版頁首不變。
- 批次加 `result: OK | NG`（必填）。失敗規則改為凝乳 5 分以下（10 分制，原本是 3 分以下）一律 NG，其餘由站主判斷；測試會檢查 Markdown 的 result 與分數一致。現有 30 筆：b002（成型不足）、b021、b029、b030 為 NG，其餘 OK。批次清單與單筆頁顯示「成功 OK／失敗 NG」。
- 各菌種整理：平均、時間範圍、最好的一次只算 OK；新增「成功／總次數」欄。`app-content/v1/batches.json` 的 cultures 改用全部批次並多 `successCount`。
- App 設定頁加「App 版本」：App 版本（versionName）、原生版本（nativeBuild＝versionCode）、內容版本（目前網頁包的 commit 前 7 碼），方便確認手機收不收得到更新、回報問題。內容版本優先顯示目前換上的 Live Update 網頁包；用 APK 內建內容時顯示「（APK 內建）」。本機建置的 `build.json` 改讀 git HEAD，不再是空字串。
- 修正手機上表格欄名疊在內容上：批次實驗頁的整理表借用了菌種表的樣式，欄名寫死成「名稱、學名…」，而且左邊留白被 `.meta-table td` 蓋掉。改成通用的 `.stack-table`，欄名放在每格的 `data-label`、顯示在內容上方。

## v0.19.0 — 2026-11-24

### Changes
- Live Update 改成「只下載有變的檔案」：建置時產生 `capawesome-live-update-manifest.json`（每個檔案的 SHA-256 與大小，也放進 APK 內建版本），發佈時每個檔案照分類資料夾（powders、market、batches、brand…）放到 `dist/app-bundle/<id>/files/`。App 先用 manifest 模式下載，失敗才下載整包 zip；舊版 App 照舊只看 zip。原本每次更新約 12 MB，新增一筆批次估計只要幾百 KB。
- 新增 Cloudflare Worker（`worker/index.mjs`、`worker/handlers.mjs`）：靜態檔照舊直接回傳；`/app-bundle/<id>/?href=` 轉成對應檔案並帶 `X-Checksum`；`/weather.json` 從 KV 回傳。
- 天氣：Worker 每 3 小時用一次請求向 Open-Meteo 抓台灣 22 縣市（各一組）與美國前 50 大城市的每小時氣溫（3 天），存進 KV（約 27 KB），App 直接讀不走 Live Update，手機快取 1 小時。城市清單在 `src/data/weather-cities.mjs`。
- 設定頁加「所在城市」；新增紀錄時用預計發酵時段的平均氣溫帶入室溫（可改），旁邊標示 Open-Meteo 出處。不用定位權限，選的城市不會傳出手機。
- 授權頁加「資料來源」（Open-Meteo，CC BY 4.0），隱私權頁加「天氣」。

## v0.18.1 — 2026-11-24

### Changes
- `@capacitor/cli`、`core`、`android` 一起升到 8.6.2（Dependabot 分開升會版本不合、CI 失敗，所以關掉 #19、#20、#23 改在這裡一次升）。原生層有變，`nativeBuild`、`versionCode` 改為 4；授權頁版本同步。
- `.github/dependabot.yml` 把 `@capacitor/*` 設成同一組，之後只會開一個 PR。
- 記錄已合併的 Dependabot 升級：astro 7.4.13、wrangler、actions/checkout 7、setup-node 7、upload-pages-artifact 5、deploy-pages 5。

## v0.18.0 — 2026-11-24

### Changes
- 發酵提醒：按「開始發酵」就用 `@capacitor/local-notifications` 在預計時間排通知（改時間會重排、移入冷藏會取消），Kefir 通知有「延後 4 小時」，點通知打開那筆紀錄。規則在 `src/lib/records/reminders.mjs`，有測試。
- 第一次開啟的 3 頁引導（可略過，頁尾「使用說明」重看），第 3 頁請求通知權限。看過的標記存 localStorage，沒有另外加 Preferences 外掛。
- 新增原生外掛，`nativeBuild`、`versionCode` 改為 3；授權頁補上新套件。
- 設定頁 `/settings/`（App 頁尾「設定」、我的紀錄首頁「提醒設定」）：延後提醒的時數可改（Kefir 預設 4 小時），存在 localStorage。哪些類型有延後按鈕由 `KINDS[kind].snoozeHours` 決定，之後加泡菜、酸種只要在 `model.mjs` 多一行。
- 同時多筆發酵：每筆紀錄各自一個通知 id，互不覆蓋（加了測試）。
- 首頁 Hero 在手機上不再撐高、上方留白縮小；菌種表改成固定欄寬比例，窄螢幕改成一列一張卡片，不用左右捲。
- 隱私權頁：拿掉 App 沒有的「刪除全部資料」，改寫成到手機設定清除資料或移除 App；補上通知的說明。

## v0.17.1 — 2026-11-24

### Changes
- 補記批次 b030（11/21 優比特500億，40°C、室溫 22°C；先發酵 6 小時沒有凝乳，冷藏 12 小時後再發酵 4 小時，凝乳約 5/10，但有異味而放棄）。確認 40°C 可以發酵但需要更長時間，下次調回較高溫度比較。

## v0.17.0 — 2026-11-24

### Changes
- App 內容更新不用再開兩次：冷啟動、從背景回到 App（距上次檢查 5 分鐘以上）、首頁下拉都會檢查；下載完在畫面下方顯示「有新內容，點這裡更新」，點了立刻換上新版（`LiveUpdate.reload()`）。沒點的話，下次重開 App 自動換上。已下載未換上時，每一頁都會顯示提示。下拉後若已是最新、沒網路或需要到商店更新，會跳短訊息。
- 判斷規則抽到 `src/lib/live-update.mjs`，附 `tests/live-update.test.mjs`。只改網頁層，不需新原生外掛，靠 Live Update 送達；但這個新流程本身送到手機時，最後一次仍要重開一次 App。

## v0.16.1 — 2026-11-24

### Changes
- 新增批次 b029（11/20 優比特500億，保溫小冰箱調低到 40°C、室溫 20°C，發酵 6 小時，完全沒有凝乳）。
## v0.16.0 — 2026-11-22

### Changes
- 「我的紀錄」改存 SQLite（`@capacitor-community/sqlite` 8.1.1），不再用 IndexedDB。資料在 App 私有資料夾的 .db 檔，系統清 WebView 資料時不會被清掉；之後 Drive 備份可直接上傳這個檔。App 還沒上架，不做舊資料搬移。
- 網站版 `/records/` 只顯示「請用 App」；SQLite 打不開或存不進去時，頁面顯示「沒有存到」，不會讓人以為存好了。App 換頁時沿用原生端已開的連線，不重開。
- CI 新增：`tests/records-store.test.mjs`（假外掛測存取、覆蓋、換頁沿用連線、打不開要失敗）、`tests/native-config.test.mjs`（nativeBuild = versionCode、授權頁列出每個 Capacitor 外掛且版本一致）、`check:bundle`（建置後檢查 minNativeBuild 與 SQLite 外掛只在延遲載入分檔，接在 `check:deploy` 最後）、CI 跑 `npx cap sync android` 並確認外掛清單已 commit。
- 新增原生外掛：`nativeBuild`、`versionCode` 改為 2，`latest.json` 的 `minNativeBuild` 跟著變 2，舊版 App 不會下載新網頁包。授權頁補上外掛。
- 文件：AGENTS.md、AppPlan 寫明紀錄的存法與限制（移除 App／清除資料會消失），app-content 不再寫「尚未實作」。

## v0.15.0 — 2026-11-16

### Changes
- 「我的紀錄」加上發酵建議（`src/lib/records/advice.mjs`，在手機上算，不上傳、不用雲端 AI）。建議時數依序取：自己同一種菌結果最好的一次 → 上一代 → 站主批次（`batches.json` 的各菌種最佳）→ 菌粉包裝時間下限 → 類型預設。上一次太酸（酸度 ≥6）少 1 小時，凝乳太軟（≤5）多 1 小時。每條建議都列出依據。
- 環境提示：發酵溫度低於 38°C 多 2 小時並警告、高於 45°C 警告；Kefir 與室溫發酵的母菌，室溫 <20°C 拉長 3 成、≥28°C 縮短 2 成；室溫 ≥30°C 提醒時間到馬上冷藏；天冷提醒牛奶先回溫；沒加奶粉提示可加脫脂奶粉；引用站主「8 小時內酸度 4.2、超過 8 小時約 5.6」與 14.5 小時失敗的紀錄。
- 時間點：顯示「現在開始的話幾點去看」；會在半夜到時間時，算出早上 7 點看要幾點開始。
- 新增紀錄畫面：條件一改建議就重算，「用這個時間」一鍵填入；預計時間留白就用建議值。從清單選菌粉不再直接填包裝時間（改列在建議依據裡）。還沒開始的紀錄在單筆畫面也看得到建議，可一鍵改預計時間。附 `tests/records-advice.test.mjs`（固定台灣時區）。

## v0.14.0 — 2026-11-16

### Changes
- 新增「我的紀錄」`/records/`（AppPlan 第 2 階段第一版）：選發酵類型（菌粉／市售優格、傳代、可傳代母菌、Kefir）→ 填菌與條件 → 按「開始發酵／移入冷藏／完成」自動記時間 → 1–10 滑桿評凝乳、質地、酸度並寫心得。進行中置頂並顯示剩餘時間（超過變紅）。傳代自動帶入菌名、代數 +1、上一代的溫度與實際發酵時數；名稱 `菌名*代數 (起始日)`。可修改（上一代、代數不能改）、可隱藏，不提供刪除。從清單選菌粉會帶入包裝的建議溫度與時間下限。
- 資料存在手機的 IndexedDB（`src/lib/records/store.ts`），不需新的原生外掛，靠 Live Update 就能送到 App；之後換 SQLite 或加 Drive 備份只改這個檔。規則在 `src/lib/records/model.mjs`，附 `tests/records-model.test.mjs`。
- App 版導覽最前面多「我的紀錄」。網站版也產生這頁（方便預覽，頁面註明資料只存在瀏覽器），但不放導覽、加 `noindex`、不進 sitemap。`BaseLayout` 新增 `noindex` 屬性。
- 照片、發酵提醒通知、第一次開啟引導、傳代線分頁還沒做（照片與通知要加原生外掛，`nativeBuild`、`versionCode` 要一起加 1）。

## v0.13.0 — 2026-11-16

### Changes
- 批次實驗頁新增兩張整理表：①發酵時間（8 小時以內／8–11／超過 11 小時，限 40–43°C）對應的平均凝乳、質地、酸度；②各菌種的批次數、傳代數、失敗數、發酵時間範圍、平均分數與「最好的一次」。凝乳 3 分以下算失敗，不進平均。原本的清單移到第 3 段。
- 新增 `src/lib/batch-insights.mjs`：把批次的溫度、發酵時數（只取發酵段，不取冷藏段）、評分（`3/5` 換成 10 分制）轉成數字。菌名只去空白分組，不猜同義字。附 `tests/batch-insights.test.mjs`。
- 新增 App 用的 `app-content/v1/batches.json`（每批數字化紀錄、各菌種整理、時間分段），並列入 `manifest.json`。之後的個人紀錄比對與發酵建議讀這份。


## v0.12.2 — 2026-11-14

### Changes
- 新增批次 b027（11/09 優比特500億，牛奶先煮過，只發酵 5 小時）、b028（11/12 優比特500億，發酵 8 小時）。
- 市售優格新增 6 款並附自拍包裝照：UNIDESIGN 生乳優格（★）、母傳頂級嚴選原味優格（★）、馬修嚴選精品優格（★）、UNIDESIGN 希臘式無加糖優酪、雪比零脂希臘式優格、馬修嚴選 Pro+ 乳蛋白增量精品優格（後三款另加牛奶蛋白等，不給星）。心樸 100% 鮮乳優格、莫凡彼希臘式補上包裝照；心樸依包裝更正為生乳、菌種 7 株。
- 市售優格星等重新設定：一星考量 CP 值，允許奶粉＋水與牛奶蛋白（乳清蛋白、膠原蛋白仍不允許）；兩星、三星的成分只能有鮮乳／生乳、菌種、益生元，再看營養數字。全部重新評星：雪比零脂希臘式、馬修嚴選 Pro+ 由不給星改為 ★（含牛奶蛋白，到不了兩星）。科克蘭零脂希臘式維持 ★★★，其餘不變。

## v0.12.1 — 2026-11-02

### Changes
- 新增批次 b026（11/01 川秀60菌、鮮奶 300ml＋過量脫脂奶粉 80ml）。
- 新增 `md/spec-kit/`：自用 SPEC-KIT 的流程（6 步、6 個關卡）、角色（用戶的 `AGENTS.md`、SPEC_BOSS、SPEC_SA）、範本與兩個 SKILL 草稿；並以本專案為例寫出需求規格 `checklist.md` 與技術規格 `plan.md`。之後用於 MES 系統開發。只有文件，尚未建 skill。

## v0.12.0 — 2026-10-21

### Changes
- CI 的 gitleaks 改用 `gitleaks git`（舊的 `detect` 已不建議使用），checkout 設 `fetch-depth: 0`，改成掃完整歷史，不再只掃最新一個 commit；下載的壓縮檔先用 SHA-256 核對再解開。`ci.yml`、`deploy.yml` 都已改。本機用同版掃過 89 個 commit，沒有發現秘密。
- 共用 skill 資料夾全部改小寫，並與 `name:` 一致：`CICD`→`cicd`、`GitCommit`→`git-commit`、`Version`→`version`（`name:` 原本是一句說明，改成 `version`）。junction 已重新建立。
- 菌粉卡片右上角改放規格，菌種移到下方表格，用逗號串成一行。沒有菌名的仍只顯示「沒有菌種資訊」。
- 包裝圖可放多張（`packImages`），一次只顯示一張，左右箭頭切換。沒有圖時只顯示「本輪未取得包裝圖」，不再多一行「包裝」。App JSON 多一個 `imageUrls`。
- 菌粉的「規格」只列包裝（每包克數 × 包數）、內容物、發酵溫度、發酵時間，有資料才顯示。原本的 `spec` 說明文字拆成 `packSize`、`contents`、`temperature`、`fermentTime`，來源與通路說明不再出現在頁面與 App JSON。
- 「菌種與菌株」頁的核心種、附加／機能菌、常溫發酵相關、常見編號菌株四個表格統一為「名稱／學名／適合溫度／特色／說明」五欄；舊名移到學名下方，編號菌株的定位與來源連結併入說明欄。「依是否含酵母/真菌分類」移到最下方改為備註。內容不增刪。
- 市售優格全部補上營養標示（每 100 g 的熱量、蛋白質、脂肪、碳水、糖；查不到的顯示「—」），新增 `energyKcalPer100`、`carbPer100`、`sugarPer100`。三星條件再加「碳水 ≤5 g 或糖 ≤3 g／100 ml」；科克蘭零脂希臘式（糖 2.9 g）仍為 ★★★。雪比經典優格依官網補上乳清蛋白、果膠。一星的菌種載體不得含澱粉；六甲田莊原味（果寡醣粉含玉米澱粉）由 ★ 改為不給星。查不到營養標示的最多一顆星；每 100 g 直接當每 100 ml 比較。
- 菌粉：移除家酪優 3 張網路下載的包裝照（授權不明）。里仁高優活補上自拍的外盒正反面，並依包裝成分表更正：菌種「克菲爾乳桿菌」改為羅伊氏乳桿菌；內容物拿掉包裝沒有的蔗糖，補上大豆卵磷脂、樹薯糊精。
- 導覽順序改為：批次實驗、菌種與菌株、優格種類、菌粉、搭配、市售優格、製法、專有名詞、關於；「詞彙」改名「專有名詞」（導覽、頁面標題、關於頁）。
- 市售優格改成菌粉頁的版面：卡片上方左邊是包裝圖（多張可翻頁），右邊是成分標示與營養標示（每項一行）；下方表格只留菌種與備註，拿掉乳源、加糖、其它添加物（資料欄位保留）。包裝圖區塊與翻頁程式抽成共用的 `src/components/PackShots.astro`，`packImage`／`packImages` 欄位兩邊共用。補上自拍包裝照（`public/market/`）。新增雪比優質蛋白希臘式（不給星，加牛奶蛋白、乳清蛋白）、雪坊 5 號（★）、味全簡單點（不給星，載體含玉米澱粉）。雪比「經典優格」依包裝改名「無加糖纖優格」並更正成分（生乳、乳清蛋白、大豆纖維、乳酸菌）與完整營養標示；雪坊 6 號補齊營養標示。
- 新增批次 b023（10/24 優比特 300億新開封）、b024（10/26 優比特 300億傳代第 1 次）、b025（10/28 Long Skyr 傳代第 3 次）。
- `/licenses/` 補上 4 個自架英文字體（Fraunces、Manrope、IBM Plex Mono 為 OFL 1.1，Rock Salt 為 Apache 2.0）的著作權與授權；授權全文放在 `public/fonts/OFL.txt`、`LICENSE-Apache-2.0.txt`。
- 市售優格推薦改成三級：★ 只看成分（允許菌種載體乳糖、寡糖粉、麥芽糊精、奶粉與益生元），★★ 加蛋白質 ≥7 g／100 ml，★★★ 再加脂肪 ≤3 g／100 ml。新增 `proteinPer100`、`fatPer100`、`nutritionBasis` 欄位並顯示在卡片上。依新標準重評：科克蘭零脂希臘式 ★★★；福樂頂級鮮奶優酪、莫凡彼希臘式、心樸由 ★★ 降為 ★（前者蛋白質 3.0 g，後兩者查不到台灣營養標示）。
- 「關於」頁新增：網站有什麼（各單元數量建置時自動計算）、資料怎麼來與怎麼看、健康聲明、隱私／授權／App 合併成一段、回報錯誤與補充資訊（IG／Threads）、最後更新日期（建置日，台灣時間）。
- 菌粉圖片下方的圖說（外袋正面／背面）與頁碼（1 / 2）改為一起置中在圖片下方。
- 新增「開放原始碼授權」頁 `/licenses/`（頁尾連結），列出網站與 App 打包的 MIT 套件：StPageFlip、Capacitor、@capacitor/app、@capawesome/capacitor-live-update，附著作權與授權全文。翻頁時間放慢為 1.4 秒，改從右下角翻、陰影加深；翻起來的紙背改成紙色，只透出淡淡的反向印刷（原本會看到同一張圖滑走）。
- 菌粉包裝圖切換改用 StPageFlip（`page-flip`，MIT）做紙張捲曲的翻書效果，單頁顯示、帶陰影，也能用手指從角落拖著翻；左右箭頭可循環。系統開啟「減少動態效果」時直接換頁。網站與 Android App 共用。
- 菌粉加上實拍包裝照（正面＋背面，轉正並統一為 900×1200）：川秀 16 菌（新增）、60 菌、100 菌、老酸奶 7 菌、雙歧 10 菌，優比特 50、300 億、500 億。依包裝背面補上發酵溫度、時間、內容物：川秀 43°C；優比特 42°C（50 為 8–12 小時、300 億 6–8 小時、500 億 4–6 小時）。川秀 60 菌、100 菌的內容物依新包裝改為脫脂奶粉／脫脂乳粉。
- Android App 加入 Live Update（`@capawesome/capacitor-live-update`，自架）：`check:deploy` 最後把 App 版（輸出到 `dist-app/`）壓成 `dist/app-bundle/<commit>.zip`，附 SHA-256 與 `latest.json`。App 啟動時比對 `/build.json` 與線上 `latest.json`，有新版就背景下載、下次開 App 生效；10 秒內沒呼叫 `ready()` 會自動退回上一版。`nativeBuild` 擋住需要新原生層的網頁包。網站、菌粉等內容更新不必重新上架。
- 加入 Capacitor 8 與 `android/` 專案，把網站包成 Android App。新增 `npm run app:sync`、`app:debug`、`app:bundle`（gradlew 由 `scripts/build-app.mjs` 以完整路徑呼叫）；App 版建置 `base` 為 `/`，並把站內資料夾式連結改寫成 `index.html`（Capacitor 不會自動對應）。release 簽章讀 `android/key.properties`。`.gitignore` 排除 `*.jks`、`*.keystore`、`android/key.properties`，保留 `gradle-wrapper.jar`；`check:gitignore` 也檢查前兩項。
- 搭配頁的隔夜燕麥範本拿掉「人份／冷藏／小時」與「×2」欄，改為「食材／份量」；份量可留白或寫範圍（`amountMax`）。原食譜改名「基本款」並換成新配方，新增「小山園抹茶杯」（作者 mukoo0630，份量暫不寫）。App 的 `overnight-oats.json` 拿掉 `servings`、`soakHours`，食材多 `amountMax`，份量不明時 `amount` 為 null。
- 菌粉頁把少於 3 款的品牌（BHK、布布優格、普羅拜爾、里仁、喜又美、米森）併成最後的「其它」，品牌說明改放在各卡片標題下。
- `deploy.yml` 新增 `verify-cloudflare`：部署後每分鐘讀正式網站的 `/build.json`，15 分鐘內 commit 對不上就讓 workflow 失敗。`/build.json` 由建置時的 `WORKERS_CI_COMMIT_SHA`（Cloudflare）或 `GITHUB_SHA`（GitHub Actions）產生，不快取。起因是 2026-10-21 有一次 push 沒觸發 Cloudflare 建置，GitHub 卻全綠。
- 菌粉頁新增四個品牌各一款：普羅拜爾 普羅優菌 Plus+、里仁 高優活 DIY 優格粉、喜又美 DIY 機能優格菌粉、米森 益生菌手作優格粉（克菲爾型，含酵母）。資料來自官網與通路頁，沒有找到獨立評價。
- 上方導覽列的「菌粉」移到「優格種類」與「菌種與菌株」中間。
- 布布鮮奶優格菌粉依官網補上內容物、發酵溫度 41–43°C、發酵與冷藏時間，評價加上官網自述的風味；菌種與官網一致。
- SQLite 匯入測試改用 `tests/fixtures/batches/` 的測試專用批次比對欄位，不再綁 b018、b020；真實批次只檢查全部匯入得了、筆數對得上。改批次內容不會再讓 CI 失敗。
- 編號菌株清單補上 17 株的菌株專屬資料：4 株有發酵溫度（OLL1073R-1、OLS3059 43°C；JCM 5805 30°C；CM4 37°C），17 株有和優格製作相關的特色（EPS、蛋白分解、乳糖利用、冷藏存活、熱殺菌菌體等），特色後附出處連結。只有菌種層級資料或來源可信度低的維持空白。
- 菌種清單新增 3 種芽孢菌：枯草芽孢桿菌（納豆菌）、克勞氏芽孢桿菌、丁酸梭菌（酪酸菌）。丁酸梭菌查不到可靠溫度，該欄留白。
- 「菌種與菌株」頁把「附加/機能菌」與「常溫發酵相關」合併為「2. 菌種清單」，依乳桿菌、雙歧桿菌、乳球菌／明串珠菌、其他排序；「常見編號菌株」改名「3. 編號菌株清單」。
- 「菌種與菌株」頁依網路資料補上各菌的適合溫度與特色，並新增菌粉裡出現但頁面沒有的 8 種：兩歧、嬰兒、青春、動物（動物亞種）雙歧桿菌、德氏乳桿菌乳亞種、費氏丙酸桿菌、腸膜明串珠菌腸膜亞種、凝結芽孢桿菌。加氏乳桿菌註明大陸譯名「格氏乳桿菌」。
- 川秀老酸奶 30 菌官網寫「嗜酸乳桿菌 HN001」，HN001 實為鼠李糖乳桿菌，菌種清單改為「鼠李糖乳桿菌 HN001」。
- 川秀 13 款依官網（fajiaoji.com）商品圖補上包裝、內容物、發酵時間與菌種清單。`YO32.22`、`YO32.15`、`YO32.16` 是複方代號，菌種清單已展開成個別菌名並去除重複。100 菌、希臘 8 菌、希臘 LGG、LGG 開菲爾不在官網目錄，維持原狀。

## v0.11.2 — 2026-10-20

### Changes
- 移除批次欄位 `scoreReproducibility` 與 `scoreSatisfaction`。凝乳、口感、酸度仍用 `resultSet`、`resultTexture`、`resultAcidity`。

## v0.11.1 — 2026-10-20

### Changes
- `AGENTS.md` 補上菌粉頁、隔夜燕麥、`app-content/v1` 與這一期只做網站的規則。
- 隔夜燕麥食材單位改為 `g`、`ml`、`顆`、`湯匙`。缺數量時建置仍會失敗。

## v0.11.0 — 2026-10-20

### Changes
- 新增隱私權頁 `/privacy/`，寫明網站不收集個人資料、Android 本機紀錄，以及 Google Drive `drive.appdata` 備份。同一頁預寫 iOS 上架後沿用的資料說明。頁尾和關於頁都有連結。
- 搭配頁改以隔夜燕麥優格為主。食譜 `overnight-oats/yogurt-cup`：傳統厚片燕麥 30 g、無糖優格 300 g。缺數量時建置會失敗。
- 建置時輸出 `app-content/v1/` 的菌粉與隔夜燕麥 JSON，以及帶 SHA-256 的 manifest。這一期只送 Android，iOS 只留平台介面。

## v0.10.0 — 2026-10-20

### Changes
- 新增「菌粉」頁，收家酪優、BHK、布布優格、川秀、優比特、安琪（百鑽）、佰生優這次搜到的發酵菌粉。頁面不放店名與連結。
- 菌粉頁不標購買通路。沒有評價只寫「沒有評價資訊」，沒有菌種只寫「沒有菌種資訊」。菌種改為逗號串。價格只留金額、幣別、單位和日期。

## v0.9.16 — 2026-10-11

### Changes
- 批次 b022（2026/10/08）加上兩張照片：優比特500 菌粉包裝、成品凝乳。

## v0.9.15 — 2026-10-11

### Changes
- `AGENTS.md` 只留代理規則：回覆格式、版本紀錄、正式網址、Markdown 為批次來源、共用 skill 不可寫入專案專名。回覆格式縮成 3 條，全文改讀 i-have-adhd skill。
- `README.md` 改寫給人看的說明，並修正正式網址、雙邊部署與 SQLite 副本的描述。

## v0.9.14 — 2026-10-11

### Changes
- 移除「新增批次」匯入工具：`新增批次.bat`、`scripts/import-batch.mjs`、`tests/import-batch.test.mjs` 與 `npm run batch:import`。
- 批次仍直接維護 `src/content/batches/*.md`。SQLite 副本仍用 `npm run batch:sqlite` 從 Markdown 重建。

## v0.9.13 — 2026-10-01

### Changes
- 正式網址定為 `https://yogurtguide.wuwaiter.com/`。Cloudflare 建置產出 sitemap；每頁 canonical 與 Open Graph 都指到這個網址。
- Cloudflare 靜態資源加上 nosniff、Referrer-Policy、禁止被 iframe。
- 字型改放 `public/fonts/`，不再向 Google Fonts 請求。
- GitHub Actions 改釘 commit SHA。

## v0.9.12 — 2026-09-30

### Changes
- 18 筆批次 Markdown 轉入 SQLite，一表一檔：`data/batches.sqlite`、`data/batch_ingredients.sqlite`、`data/batch_photos.sqlite`。頁面仍讀 Markdown。

## v0.9.11 — 2026-09-30

### Changes
- Gitleaks 改為直接執行 `gitleaks detect`（v8.30.1），不再用會對 PR 留言的 action。Dependabot 的 PR 不會再因留言失敗而中斷。

## v0.9.10 — 2026-09-30

### Changes
- CICD skill 補上：遠端用 `npm ci`、權限只開給部署 job、action 釘 commit SHA、禁止 `pull_request_target` 與把 PR 內容拼進 shell。

## v0.9.9 — 2026-09-30

### Changes
- PR 的 CI 改跑 gitleaks 與 `check:deploy`，與正式部署同一套檢查，仍不部署。過期的 PR 檢查會取消，job 上限 15 分鐘。
- 加入 Dependabot（npm 與 GitHub Actions，每週）。
- `wrangler` 釘在 devDependency，避免 Cloudflare 每次抓最新版。

## v0.9.8 — 2026-09-29

### Changes
- 部署檢查收成 `npm run check:deploy`。GitHub Pages 與 Cloudflare 分開跑這支指令；Cloudflare 不使用 GitHub 上的 API token。
- `wrangler.toml` 改成 Workers 靜態資源（`[assets] directory = "./dist"`），修正 Cloudflare `wrangler deploy` 找不到 entry-point。
- Cloudflare 建置時（`WORKERS_CI=1`）`base` 改為 `/`；GitHub Pages 維持 `/YogurtGuide/`。

## v0.9.7 — 2026-09-29

### Changes
- 刪除 GitHub Actions 的 deploy-cloudflare。Cloudflare Pages 改由 Cloudflare 自己的 Git 連線部署；GitHub Pages 仍等 deploy.yml 的檢查通過才上線。

## v0.9.6 — 2026-09-27

### Changes
- 新增批次 b018（2026/09/27）：優比特50菌粉、義美全脂 400 ml + Synlait 脫脂 40 ml／水 260 ml；42°C 發酵 11 h。凝乳 8、質地 8、酸度 3。容易析出較多乳清。

## v0.9.5 — 2026-09-28

### Changes
- GitCommit 收進 commit 前驗證（`test:ci`，改了內容再 `build`），並刪除 PreCommitCheck。

## v0.9.4 — 2026-09-23

### Changes
- 新增批次 b017（2026/09/23）：Long Skyr 傳代第 1 次 60 ml、義美全脂 350 ml、室溫 28°C 發酵 12 h；冷藏至隔天 20:00。凝乳 8、質地 7、酸度 3。

## v0.9.3 — 2026-09-22

### Changes
- 新增批次 b016（2026/09/22）：川秀60菌傳代第 1 次 60 ml、義美全脂 400 ml + Synlait 脫脂 40 ml／水 260 ml；與 b015 分數相同（凝乳／質地 8、酸度 4）。

## v0.9.2 — 2026-09-20

### Changes
- 新增批次 b015（2026/09/20）：川秀60菌粉、義美全脂 350 ml + Synlait 脫脂 40 ml／水 260 ml；8 h 仍水狀，12.5 h 凝乳 8/10。

## v0.9.1 — 2026-09-12

### Changes
- 新增批次 b013（2026/09/09）：川秀7菌老酸奶菌粉、義美全脂 350 ml + 豐力富 45 ml；發酵過頭後加鹽濾成希臘酸奶。
- 新增批次 b014（2026/09/10）：川秀7菌老酸奶傳代第 1 次 60 ml、義美全脂 200 ml + 豐力富 80 ml。

## v0.9.0 — 2026-09-11

### Changes
- 新增 CI/CD：commit 必跑單元測試、push 檢查 gitignore 與安全性，main 部署 GitHub Pages 與 Cloudflare Pages。

## v0.8.41 — 2026-09-07

### Changes
- 編號菌株說明補上川秀、比優特有標示的 BB-12、LGG、Bi-07。

## v0.8.40 — 2026-09-07

### Changes
- 編號菌株「說明」改為直接寫產品；無產品則留空，不再寫台灣未見／無常態販售。

## v0.8.39 — 2026-09-07

### Changes
- 常見編號菌株表去掉「使用型態」；「乳製品用途」改為「說明」，改列台灣可見產品。

## v0.8.38 — 2026-09-07

### Changes
- 批次 b012（2026/09/05）加上成品照片。

## v0.8.37 — 2026-09-07

### Changes
- 批次 field note 左側「field note」改貼左緣 gutter，不再蓋住 set／acidity／temperature。

## v0.8.36 — 2026-09-07

### Changes
- 新增批次 b012（2026/09/05）：比優特 300億菌粉、義美全脂 350 ml + 豐力富 45 ml。

## v0.8.35 — 2026-09-07

### Changes
- 燕麥種類表：傳統厚片燕麥說明中「優格碗最常見」加粗。

## v0.8.34 — 2026-09-07

### Changes
- 燕麥「挑選與吃法四點」對齊種類表：快熟不當首選、優格拌料算澱粉、拌優格≠熱煮溶出。

## v0.8.33 — 2026-09-07

### Changes
- 燕麥詳情：常見種類與比較表合併為「燕麥種類」（中英分欄）；表中移除燕麥奶；GI 說明改放表後；刪除禾凌診所出處句。

## v0.8.32 — 2026-09-07

### Changes
- 燕麥詳情頁先列常見種類（含燕麥米、燕麥麩皮、黑麥麩皮），並加比較表：GI 範圍與是否可加入優格。

## v0.8.31 — 2026-09-06

### Changes
- 原型食材「燕麥」改為列表 2–3 句簡介，詳情另頁；補鋼切/厚片排序、取代主食、60–80 g 與 3 g β-葡聚醣、熱煮、燕麥奶、Granola 添加物與優格吃法。

## v0.8.30 — 2026-09-06

### Changes
- 原型食材新增洋車前子殼（psyllium husk）。

## v0.8.29 — 2026-09-06

### Changes
- 益生元 8 筆改回單一列表，不再分「證據較完整／候選纖維」。

## v0.8.28 — 2026-09-06

### Changes
- 益生元列表分成「證據較完整」（菊粉、GOS、FOS、乳酮糖）與「候選纖維」（XOS、PHGG、聚葡萄糖、難消化性麥芽糊精）；8 筆均為難消化醣類，後段不當成與菊粉同等確立。

## v0.8.27 — 2026-09-06

### Changes
- 搭配頁導言只保留「整理自公開搭配文與食譜」。

## v0.8.26 — 2026-09-06

### Changes
- 搭配頁「可添加的單品」更名為「原型食材」；條目「燕麥/Granola」更名為「燕麥」（內文仍說明 Granola）。

## v0.8.25 — 2026-09-06

### Changes
- 搭配頁區塊改為：1 可添加的單品、2 益生元（原添加物）、3 搭配組合。

## v0.8.24 — 2026-09-06

### Changes
- 搭配頁排序：添加物改為菊苣纖維、半乳寡糖，其後仍為果寡糖、木寡糖、PHGG、乳酮糖、聚葡萄糖、難消化性麥芽糊精。
- 可添加的單品只留燕麥/Granola、奇亞籽、亞麻籽粉。
- 搭配組合刪除「水果」分組。

## v0.8.23 — 2026-09-05

### Changes
- 添加物新增聚葡萄糖、難消化性麥芽糊精（抗性糊精；註明 ≠ 普通麥芽糊精）。

## v0.8.22 — 2026-09-05

### Changes
- 添加物新增果寡糖（FOS）、半乳寡糖（GOS）、木寡糖（XOS）；並補水解瓜爾膠（PHGG）、乳酮糖。
- 更新菊苣纖維說明：定位為長鏈菊粉，短鏈改指向果寡糖頁；發酵前後、家用 1% 與文獻劑量上限仍保留。

## v0.8.21 — 2026-09-05

### Changes
- 搭配頁將「燕麥片」與「穀物麥片/Granola」合併為一項，依全穀燕麥（鋼切/厚片）、份量替換、熱煮、燕麥奶≠全穀、Granola 隱性糖油等說明更新。

## v0.8.20 — 2026-09-04

### Changes
- 首頁 hero 拿掉 `field notes`；恢復手寫 Yogurt 為主標；「優格製程筆記」與 `yogurt process notes` 同為等寬小標、排在手寫字下方。

## v0.8.19 — 2026-09-03

### Changes
- 依 mono-color-skill 調整全站視覺：內文底改 Neutral White `#FAFAF7`（移除整頁藍漸層洗底），Powder Blue 只留 hero 色帶與規則線。
- 新增第二墨 Signal Red `#C83232`，僅用於現行導覽底線、市售星標、field note 備註標籤、列表 hover 左規則。
- 首頁 hero 主標改 serif「優格製程筆記」，mono 支援行 `yogurt process notes`，手寫字降為次要註記 `field notes`。
- 去裝飾：header 取消 blur/陰影改實色紙底＋細線；QR 去圓角陰影；`record-chips` 改 rule + mono；`record-block` 去淡藍底。
- 內頁 masthead 由全寬藍漸層改為大標題＋左側 Powder Blue 色條＋細規則線。
- 社群圖示由黑色圓鈕改為炭色線框方形。

## v0.8.18 — 2026-09-03

### Changes
- Skill 資料夾改名：`.agents/skills/mono-color/` → `.agents/skills/mono-color-skill/`（frontmatter `name` 同步）。

## v0.8.17 — 2026-09-03

### Changes
- 全站內容將全形「／」統一改為半形「/」（src 內 43 個檔）。

## v0.8.16 — 2026-09-03

### Changes
- 將 [mono-color-skill](https://github.com/yanliudesign/mono-color-skill) 安裝為專案 Skill：`.agents/skills/mono-color-skill/`（含 design-system／swatches／examples）。

## v0.8.15 — 2026-09-03

### Changes
- 新增批次實驗 2026/09/02：義美全脂＋豐力富、莫凡彼希臘式優格 50ml 作 starter、42°C×13h；凝乳 7／質地 8／酸度 5，觀察明顯 EPS 與偏明顯酸味。

## v0.8.14 — 2026-09-03

### Changes
- 統一三款市售優格標示格式：莫凡彼／科克蘭／心樸的成分標示與乳源用語。

## v0.8.13 — 2026-09-03

### Changes
- Footer Instagram QR 中央圖示改為官方風格漸層圓底＋白相機；Threads 仍為黑圓白圖示。

## v0.8.12 — 2026-09-03

### Changes
- 市售優格新增「莫凡彼 希臘式優格（無加糖／原味）」：成分牛奶＋四活菌，列 ★★；註明有糖口味不符推薦條件。

## v0.8.11 — 2026-09-03

### Changes
- 首頁 hero 上方留白縮為約原本 2/3（min-height 78vh→52vh）。

## v0.8.10 — 2026-09-03

### Changes
- 首頁 hero 社群改回黑圓圖示；footer 維持 QR。
- Footer 文案改為「中文記述…」在上、「YogurtGuide — …」在下；QR 靠右。

## v0.8.9 — 2026-09-03

### Changes
- Instagram／Threads 改為黑色系可掃描 QR（中央白圖示圓標），點擊仍開啟對應連結。

## v0.8.8 — 2026-09-03

### Changes
- Instagram／Threads 圖示恢復為黑圓白圖示（撤銷漸層版）。

## v0.8.7 — 2026-09-03

### Changes
- Instagram／Threads 圓形圖示改為 Instagram 風格漸層（黃橙→洋紅→紫）＋白圖示。

## v0.8.6 — 2026-09-03

### Changes
- 首頁「Yogurt」改 Rock Salt；「優格製程筆記」放大一級。
- Instagram／Threads 改為圓形黑底白圖示連結（首頁 hero 與全站 footer）。

## v0.8.5 — 2026-09-03

### Changes
- 首頁 hero：「Yogurt」改手寫字體（Caveat），與「優格製程筆記」之間加一行間距。

## v0.8.4 — 2026-09-03

### Changes
- 批次 field note 移除溫度圓框；右側改固定手繪風格優格圖，不再使用下方批次照片。

## v0.8.3 — 2026-09-03

### Changes
- 批次詳情頁移除「完整紀錄」摺疊，field note 下方直接顯示完整欄位與照片。

## v0.8.2 — 2026-09-03

### Changes
- 首頁 hero 改為純文字 wordmark，移除帶色塊底的 logo 圖，避免與背景疊出矩形。
- 批次詳情頁改為 field note 雙欄版面（大日期、等寬參數、右側網點照片）；完整紀錄收進可展開區塊。

## v0.8.1 — 2026-09-03

### Changes
- 全站內頁補強 Powder Blue：標題全寬色塊、紙面底色加深、導覽底線、列表左側強調與區塊淡藍底。

## v0.8.0 — 2026-09-03

### Changes
- 網站視覺改為 Powder Blue 編輯印刷風（中性白／冷灰底＋`#9EB8D3` 主色＋炭灰字）。
- 導覽改用白底 logo、首頁 hero 改用色塊底 logo；favicon 同步更新。
- 改版前綠系主題備份於本機 `.backup/theme-green-20260903/`（已 gitignore）。

## v0.7.5 — 2026-09-01

### Changes
- 保留 2026/08/31 的 b010 批次，移除內容完全相同的重複批次 b011。

## v0.6.20 — 2026-08-29

### Changes
- 新增批次實驗 2026/08/28：戀職人全脂鮮奶＋豐力富奶粉、川秀60菌傳代第 1 次、保溫小冰箱 42°C×9h。

## v0.6.19 — 2026-08-29

### Changes
- 批次菌種顯示：缺少容量時不再標「容量未記」，改為直接省略容量。

## v0.6.18 — 2026-08-28

### Changes
- 統一全部批次的菌種格式為「來源（內容）」：市售優格顯示名稱與容量、菌粉顯示品牌與種類、傳代顯示菌種、次數與容量。
- 歷史批次缺少傳代容量時明確標示「容量未記」。

## v0.6.17 — 2026-08-27

### Changes
- 更正 2026/08/26 批次的川秀60菌為新開封菌粉，不是留存母種。

## v0.6.16 — 2026-08-27

### Changes
- 修正 2026/08/26 批次菌種為川秀60菌留存母種。

## v0.6.15 — 2026-08-27

### Changes
- 新增 2026/08/26 批次紀錄，並自本批次起註明酸度分數越高代表越酸。

## v0.6.14 — 2026-08-27

### Changes
- 移除優格種類、菌種與菌株及優格單項頁的頁籤切換列。

## v0.6.13 — 2026-08-26

### Changes
- 優格種類頁移除「溫度 × 型態矩陣」及其補充說明。

## v0.6.12 — 2026-08-26

### Changes
- 全專案資料一致性稽核：補正 README 的實際資料位置、本機背景伺服器指令與 base path。
- 修正「傳代」「巴氏殺菌」「乳酸菌」「希臘式」詞彙中過度固定或定義混用的敘述。
- Milk Kefir 與 Water Kefir 統一以「概述（Overview）」作為第一個內容章節。
- Water Kefir 的 *Lactobacillus nagelii* 更新為 2020 年後現行學名 *Liquorilactobacillus nagelii*，並保留舊名對照。
- 校正版本歷史的編號菌株筆數：實際資料為 62 筆，不是 63 筆。
- 將「高溫巴氏後接種法」更名為「高溫預熱後接種法」，避免混淆巴氏殺菌與優格凝膠用高溫預處理。
- 標準優格的傳代提示改依供應商說明與實際表現判斷，不再宣稱活性必然逐代下降。

## v0.6.11 — 2026-08-25

### Changes
- 添加物清單加入與可添加單品相同的群組縮排，使菊苣纖維與 Za’atar 左側對齊。

## v0.6.10 — 2026-08-25

### Changes
- 添加物卡片改用與可添加單品一致的標題、英文副標與內文格式，並保留詳細頁連結。

## v0.6.9 — 2026-08-25

### Changes
- 搭配頁的可添加單品改為每種食材獨立顯示，不再以斜線或加號合併多個項目。
- 從可添加單品移除水果分類；水果搭配組合維持不變。

## v0.6.8 — 2026-08-25

### Changes
- 修正優格與替代菌種優格的 Codex 定義，補充食品名稱、物種與菌株的層級關係。
- 修正 Ayran 的標準兩菌與製程定位，補齊 Piimä、希臘優格菌粉的菌相說明。
- 移除固定「3–5 代」通則，改以供應商說明與實際發酵表現判斷傳代。
- 為 DIY／商品型名稱增加分類註記，並在編號菌株表標示活菌與熱處理菌體使用限制。

## v0.6.7 — 2026-08-25

### Changes
- 新增專案專用 ELI5 Skill，支援繁體中文零基礎解釋與按需圖解。
- 將 ELI5 Skill 改為通用回答方式，移除 YogurtGuide、Astro 與 Markdown Content Collections 專案限定。
- ELI5 只調整解釋深度與表達形式，不改變任務範圍、工具、權限或領域規則。

## v0.6.6 — 2026-08-25

### Changes
- 批次 2026/08/24：發酵設備改為「保溫小冰箱 固定 42度」。

## v0.6.5 — 2026-08-25

### Changes
- 批次 2026/08/21：發酵設備改為「保溫小冰箱, 固定42度」；牛奶改為「鮮奶 700ml(義美全脂), 鮮奶先煮約 7–8 分鐘」。

## v0.6.4 — 2026-08-25

### Changes
- 批次牛奶顯示：奶粉＋水改為「奶粉 總量 (品牌奶粉 x + 水 y)」，例如「奶粉 700ml (豐力富全脂奶粉 100ml + 水 600ml)」。

## v0.6.3 — 2026-08-25

### Changes
- 批次實驗 2026/08/24 加上成品照片。

## v0.6.2 — 2026-08-25

### Changes
- 新增批次實驗 2026/08/24：豐力富全脂奶粉＋水、心樸優格 120 ml 當 starter、保溫小冰箱 42°C×10h。

## v0.6.1 — 2026-08-25

### Changes
- 常見編號菌株由 10 組擴充為 62 個可追溯菌株，補上現行學名、舊名、乳品用途、核心／附加菌定位與逐筆來源。
- 編號菌株改由獨立 TypeScript 資料檔管理，頁面自動顯示筆數。
- 「資料來源」改為依菌株資料自動去重彙整，含新補入的統一 LP33、森永 B-3、FDA GRAS 等連結。
- 補充附加菌物種對照，並讓大型菌株表格可在窄螢幕水平捲動。

## v0.6.0 — 2026-08-25

### Changes
- 主導覽將原「菌種」拆成「優格種類」與「菌種」兩個分頁。
- 優格種類頁整合適溫、產品風格、反復接種與原接種型態內容。
- 菌種頁整合核心種、附加菌、常溫菌、酵母／真菌分類，並新增 10 組可核實的編號菌株與來源。

## v0.5.2 — 2026-08-24

### Changes
- 批次實驗 2026/08/21 加上成品照片。

## v0.5.1 — 2026-08-24

### Changes
- 新增批次實驗 2026/08/21：義美全脂鮮奶 700 ml、川秀 100 菌傳代第 1 次、保溫小冰箱 42°C。

## v0.5.0 — 2026-08-24

### Changes
- 搭配頁新增「3. 添加物」，第一項為菊苣纖維（菊粉／FOS）；列表只顯示一句用法，細節在獨立頁並對照公開論文。

## v0.4.3 — 2026-08-23

### Changes
- 搭配頁新增「水果」組：莓果蜂蜜碗、香蕉肉桂、芒果奇亞、奇異果清爽、蘋果肉桂堅果，以及對應單品。

## v0.4.2 — 2026-08-10

### Changes
- 移除首頁 Hero 的「查看批次實驗」與「方法論」按鈕。
- 首頁 Hero 副標題在桌面版維持單行，窄螢幕保留自動換行以避免溢出。

## v0.4.1 — 2026-08-09

### Changes
- 統一市售優格「其他常見款」與推薦商品的資訊分類順序及欄位名稱。
- 其他常見款改為顯示成分標示、菌種、加糖、其它添加物與備註。

## v0.4.0 — 2026-08-09

### Changes
- 市售優格推薦改為 0–2 星，科克蘭零脂希臘式優格、心樸 100%鮮乳優格及福樂頂級鮮奶優酪標為二星最推薦。
- 成分標示統一以「乳酸菌」呈現，具體菌種名稱僅保留於菌種欄位。

## v0.3.2 — 2026-08-09

### Changes
- 調整物種對照頁順序，將附加／機能菌移至優格核心種後方。

## v0.3.1 — 2026-08-09

### Changes
- 新增 Milk Kefir 每批完成、暫停 1–3 天、1–2 週及 2 週以上的分級保存方式。
- 補充冷藏換奶、冷凍、復甦流程與污染丟棄判斷。

## v0.3.0 — 2026-08-09

### Changes
- 將 Milk Kefir 與 Water Kefir 拆分為兩筆獨立菌種資料與頁面。
- 以現行市場常見名稱、販售形式與購買辨識為主，補充雪蓮菌俗名的混用風險。
- 新增美國、德國、中亞及中東的菌粒、starter 與瓶裝 Kefir 市場例證。

## v0.2.1 — 2026-08-09

### Changes
- 擴充 Kefir 的北高加索、中國西藏與新疆歷史、菌相及製程差異。
- 補充新疆小河古 Kefir 奶酪的東亞傳播證據，並區分天山 tibicos 水克菲爾。

## v0.2.0 — 2026-08-09

### Changes
- 新增 Kefir（克菲爾／牛奶克菲爾）菌種介紹、菌相、製作條件與傳代說明。
- 菌種詳情頁新增 kefir grains 型態標籤。

## v0.1.2 — 2026-08-08

### Changes
- 移除空目錄、建置產物，以及與本專案無關或不再使用的開發工具設定。
- 更新 i-have-adhd Skill，將舊 SQLite Seed 流程改為 Markdown Content Collections 建置流程。

## v0.1.1 — 2026-08-08

### Changes
- 移除未參與網站建置的知識庫研究筆記與舊 SQLite 占位目錄。
- 清理 Astro 與 pnpm 的本機快取，不影響網站內容與路由。

## v0.1.0 — 2026-08-08

### Changes
- 將 64 筆菌種、製法、批次、詞彙與市售優格資料遷移為獨立 Markdown Content Collections。
- 以 Astro Zod schema 驗證欄位、enum、評分範圍與跨集合 reference。
- 頁面改用 `astro:content` 查詢與原生 Markdown 渲染，維持既有 35 條靜態路由。
- 移除 SQLite、Seed、資料庫初始化流程與 `marked` 相依套件。
