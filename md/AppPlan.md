# YogurtGuide Android App 計畫與規格

最後整理：2026-10-28。決定來源是 2026-10-27 的逐題訪談與 2026-10-28 的補充。

## 總覽

| 階段 | 內容 | 狀態 |
|---|---|---|
| 1 | Capacitor 包網站 + Live Update，產出可上架的 AAB | 大部分完成，缺 keystore、AAB、App 名稱與圖示 |
| 2 | App 專屬「自製優格紀錄」，資料只存手機 | 規格已定，未開始 |
| 上架 | 第 2 階段完成後才上 Google Play | 需先申請開發者帳號並跑封閉測試 |
| 3 | Google Drive 備份（drive.file） | 程式完成，待手機驗證 |
| 之後 | 傳代線趨勢圖、Kefir 二次發酵、匯出 Markdown | 待排 |

---

## 第 1 階段：包網站

### 已完成

- Capacitor 8，App ID `com.wuwaiter.yogurtguide`，`android/` 專案。
- App 版建置：`CAP_BUILD=1`、`base` 為 `/`、輸出 `dist-app/`，站內連結改寫成 `.../index.html`（`scripts/build-app.mjs`）。
- Live Update（`@capawesome/capacitor-live-update`，自架）：`check:deploy` 產生 `dist/app-bundle/<commit>.zip` 與 `latest.json`；App 冷啟動、從背景回來（隔 5 分鐘以上）、首頁下拉時比對 `/build.json`，背景下載後顯示「有新內容，點這裡更新」，點了立刻換新版，沒點就下次開啟生效；10 秒內沒呼叫 `ready()` 自動退回。
- 2026-11-24 起改成只下載有變的檔案（manifest 模式，經 `worker/handlers.mjs` 的 `?href=`），失敗才下載整包 zip。
- 天氣（2026-11-24；2026-11-26 改用 MET Norway，因為 Open-Meteo 免費版不能商用）：Worker 每小時抓一組、每個城市每 3 小時向 MET Norway 抓台灣 22 縣市與美國前 50 大城市，App 讀 `/weather.json`，依設定頁的城市帶入室溫。
- `nativeBuild`（`src/config/platforms.ts`）擋住需要新原生層的網頁包。
- Cloudflare 漏建置檢查（`deploy.yml` 的 `verify-cloudflare`，比對 `/build.json` 的 commit）。
- 開放原始碼授權頁 `/licenses/`、隱私權頁 `/privacy/`。
- Cloudflare 靜態資源請求免費且不限次數；單檔上限 25 MiB（網頁包約 8 MB）。

### 未完成

1. **keystore**：由站主自己執行 `keytool` 建立，放在 repo 外（`D:/WadeDev/.keystores/`），填 `android/key.properties`。另外備份，遺失就無法更新 App。
2. **App 名稱**：桌面顯示「優格筆記」；Google Play 標題「優格筆記 YogurtGuide：自製優格紀錄」。
3. **App 圖示**：用網頁小圖示（`public/favicon.svg`，藍底白杯）產生 Android 各尺寸，含 adaptive icon。
4. **AAB**：`npm run app:bundle`。

---

## 內容同步（菌粉、市售優格的文字與照片）

原則：網站內容一更新，App 就跟著更新，不必更新 APK。

### 文字：跟著 Live Update 網頁包

- 頁面文字已在網頁包裡，`check:deploy` 發布後，App 下載後點提示即生效，沒點就下次開啟生效。

### 照片：不放進網頁包，改從網站讀（2026-10-28 決定，方案 B）

- 原因：網頁包 9.0 MB 中照片佔 8.3 MB，改一個字也要整包重下載。照片移出後網頁包預計 1 MB 以下。
- App 版建置（`scripts/build-app.mjs`）把站內圖片路徑改寫成正式網址，例如 `/powders/x.jpg` → `https://yogurtguide.wuwaiter.com/powders/x.jpg`，並從 `dist-app/` 刪掉圖片檔。
- 快取：靠 WebView 的 HTTP 快取。`public/_headers` 給圖片 `Cache-Control: public, max-age=2592000`（30 天）。換照片時**改檔名**，避免手機看到舊圖。
- 離線又沒有快取時：顯示圖片的說明文字（`alt`），版面不跑掉。
- 網站本身不受影響，仍用相對路徑。

### 清單資料：`app-content/v1/*.json`

第 2 階段「從菌粉／市售優格清單選擇」用的結構化資料，`npm run build` 時從 Markdown 產生。目前**尚未產出**，第 2 階段開始時實作。

| 檔案 | 欄位 |
|---|---|
| `powders.json` | `id`、品牌、產品名、菌種、發酵溫度、發酵時間、照片網址 |
| `market-yogurts.json` | `id`、品牌、產品名、菌種、星等、照片網址 |
| `index.json` | `schemaVersion`、`generatedAt`、各檔清單 |

- 一起放進網頁包（離線可用），也放在網站上（`/app-content/v1/`，已設 CORS 與 5 分鐘快取）。
- 紀錄裡只存 `id` 加上當時的名稱。產品下架或改名時，舊紀錄照樣顯示。
- 欄位要改格式時用 `v2/`，`v1/` 保留到舊版網頁包不再使用。

---

## 第 2 階段：自製優格紀錄

### App 結構

- 底部固定 3 個分頁：**我的紀錄**（預設）｜**菌粉**｜**更多**（網站其他內容）。
- 紀錄功能只在 App 版出現，網站版不顯示。

### 發酵類型（新增紀錄的第一步）

選了類型後只顯示該類型用得到的欄位。

| 類型 | 說明 | 菌的來源 |
|---|---|---|
| ① 菌粉／市售優格 | 用新開的菌粉或市售優格接種 | 從菌粉、市售優格清單搜尋選擇，帶入建議溫度與時間；找不到可手填 |
| ② 菌粉／市售優格的傳代 | 用 ① 做出來的優格再接種 | 選「上一代」 |
| ③ 可傳代母菌 | 例如 Skyr 這類可長期傳代的菌 | 第一次手填或選清單；之後選「上一代」 |
| ④ Kefir | 菌粒發酵 | 菌粒名稱；之後選「上一代」 |

### 欄位

- 以網站批次欄位為準（`src/content.config.ts` 的 `batches`），手機上依類型精簡。
- 評分（2026-12-04 改）：凝乳、酸度用 **1–10 滑桿**，都是越高越好、6 分以上才算成功（酸度太酸給低分）；總分＝凝乳＋酸度。質地改成三選一：凝固型（Set）、攪拌型（Stirred）、飲用型（Drink）。舊紀錄讀出來時自動換算（酸度 10 − 舊值，質地分數拿掉）。
- 照片：**壓縮**（長邊 1600 px、約 300 KB），**每筆最多 4 張**，只存手機。

### 傳代線

- 每筆 ① 類紀錄是一條新線的**第 0 代**；選它（或它的後代）當上一代的紀錄都屬同一條線。
- 傳代中斷後用同一種菌粉重做，就是**另一條新線**。
- 選「上一代」時自動帶入：菌名、代數 +1、上次的溫度與時間。
- 名稱自動產生：`菌名*代數 (起始日)`，例如 `優比特 500億*3 (2026/10/8)`。符號一律**半形**。

### 計時與提醒

- 每筆紀錄的階段：**發酵 → 冷藏**。按「開始發酵」「移入冷藏」「完成」自動記時間，不用手填。
- ①②③：預計時間從清單建議值或上一代帶入，時間到發通知提醒去看凝固。
- ④ Kefir：開始時自選幾小時後提醒（預設 24 小時），通知內容是「去看看凝固程度」，可一鍵延後（時數在設定頁改，預設 4 小時；2026-11-24）。
- 可以同時有多筆在發酵，每筆各自提醒。之後加泡菜、酸種：在 `src/lib/records/model.mjs` 的 `KINDS` 加一行，要延後按鈕就給 `snoozeHours`。
- Kefir 二次發酵：不記錄（2026-10-28 決定）。

### 紀錄首頁

- **進行中**（發酵中、冷藏中）置頂，顯示剩餘時間與下一步按鈕。
- 下面是全部紀錄，依日期新到舊。
- 另有「傳代線」分頁可切換。

### 修改、隱藏、刪除

- 所有欄位都可修改，「上一代」除外（避免傳代線錯亂）。
- 可「隱藏」：不顯示在首頁，資料與傳代關係保留，可取消隱藏。
- 第一版**不提供刪除**。

### 不在第一版

- 傳代線趨勢圖（資料格式先預留：評分為數字、代數有關聯）。

### 技術選擇（實作時確認）

| 需求 | 預計做法 |
|---|---|
| 紀錄資料 | `@capacitor-community/sqlite`（nativeBuild 2 起），只在 App；網站版不能存。移除 App／清除資料都會消失，靠第 3 階段備份 |
| 照片 | 存 SQLite 的 `photos` 表（nativeBuild 7，不另加外掛） |
| 選圖 | 網頁內建選檔畫面 |
| 發酵提醒 | `@capacitor/local-notifications`（nativeBuild 3 起，2026-11-24 實作；規則在 `src/lib/records/reminders.mjs`） |

新增這些原生外掛時，`nativeBuild` 與 `versionCode` 一起加 1；`/licenses/` 補上新套件。

---

## 第 3 階段：Google Drive 備份（nativeBuild 8 起）

- 畫面在設定頁（`src/components/DriveBackup.astro`），手動按「備份」「還原」。規則在 `src/lib/records/backup.mjs`，Drive REST 在 `drive.mjs`，原生授權在 `GoogleDriveAuthPlugin.java`。
- 位置：使用者自己 Drive 的「YogurtGuide」資料夾，看得到。權限只要 `drive.file`（非敏感，App 只能碰自己建立的檔案）。
  - 2026-12-22 從 `drive.appdata` 改過來：站主要用電腦版 Drive 讀備份來發布批次，隱藏資料夾在電腦上看不到。
- 內容：`yogurtguide-backup.json`（全部紀錄＋設定）與每張照片一個 `photo_<id>.jpg`。
  - 2026-12-22 從「直接上傳 .db 檔」改過來：要能合併兩邊的紀錄，照片只傳新增的，也不必多裝檔案外掛。
- 合併：同一筆留 `updatedAt` 較新的，只有一邊有的都留。剛重裝的空 App 按備份不會蓋掉舊資料。還原只補不刪。
- 照片先傳、清單最後傳；備份檔壞掉或版本較新時停下，不覆蓋。拿掉的照片移到 Drive 垃圾桶。
- 照片存在 SQLite 的 `photos` 表（縮到長邊 1600px 的 JPEG，每筆最多 6 張），用網頁選檔，不需要相機權限。
- 不用 Android 內建自動備份：每 App 上限 25 MB，約 20 筆含照片的紀錄就滿。

### Google Cloud 設定（站主做一次）

1. 建專案、啟用 Google Drive API。
2. OAuth 同意畫面：外部、「測試」狀態，把自己和測試者的帳號加進測試使用者；範圍加 `drive.file`。
3. 建兩個 **Android** OAuth 用戶端，套件名稱都是 `com.wuwaiter.yogurtguide`，SHA-1 分別填正式版與 debug 版的簽章。程式裡不放用戶端 ID，Google 用套件名稱＋SHA-1 認 App。

---

## 上架

- 申請 Google Play **個人**開發者帳號（US$25、身分驗證）。
- 個人帳號正式上架前要跑**封閉測試**：至少 12 位測試者、連續 14 天。第 2 階段開發期間就先申請帳號、找測試者（IG／Threads），測試與開發同時進行。
- 隱私權政策網址：`https://yogurtguide.wuwaiter.com/privacy/`，內容要和第 2 階段實際行為一致（資料只存手機、通知權限、相機權限）。

---

## 第一次開啟的引導（2026-10-28 決定要做）

- 只在第一次開啟時顯示，可隨時「略過」；之後可從「更多」重看。
- 3 頁（2026-10-28 確認）：
  1. 這是什麼：自製優格紀錄＋菌粉、市售優格資料。
  2. 怎麼記：選發酵類型 → 開始發酵 → 時間到提醒 → 移入冷藏 → 評分。
  3. 資料在哪：紀錄只存在這支手機；要發酵提醒就允許通知（在這頁才請求通知權限）。
- 已看過的狀態存在手機（WebView 的 localStorage，2026-11-24 實作；不另加 Preferences 外掛）。頁尾「使用說明」可重看。
- 已實作：`src/components/AppOnboarding.astro`、`src/lib/onboarding.mjs`。

## 語言

- 只有繁體中文（2026-10-28 決定，不做英文）。

## 待辦 (2026-12-30 新增，5 步計劃都結束後才開始)

1. **常用菌粉**：菌粉可以設成「常用」，常用的列在清單最上方。
2. **「我的紀錄」畫面簡化**：只列必要資訊。先提方案，站主選定後才改。

## 待確認

- 「我的紀錄」簡化要用哪個方案。
