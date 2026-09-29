# 觀塘樂Teen會 — 童心童玩（分流入口＋活動頁＋職員後台原型）

## Project Overview
- **名稱**：香港基督教服務處 觀塘樂Teen會 — 會員分流入口頁 + 童心童玩（兒童及家庭活動）+ 職員後台
- **目標**：從 Genspark Design 交出的 HTML 高保真設計稿（`designer2-7145c993-9464-4b6a-a176-82b885a2f0f3`），在 Hono + Cloudflare Pages 專案中重新實作，做出可預覽的網站原型（含分流入口頁）。
- **背景延續**：本專案延續舊專案 `44a99bad-e351-4e05-867b-c17f658a2626`（青嵐紙 YouTHINK 青年活動網站），本次新增「童心童玩」兒童及家庭活動線，並以分流入口頁銜接兩條活動線。

## 功能總覽
1. **會員分流入口頁** `/`（**2026-09-25 重新設計**：改用日式入口網站風格，參考 Genspark Design 交付稿 `design_handoff_homepage_portal.zip`；舊版備份於 `src/pages/entry.old.raw.html`）
   - 頁面已改為**獨立版面**（不再套用 `kt-shared.css`／`kt-shared.js` 的共用頁首頁尾，改為頁內自帶頭尾），品牌色沿用觀塘樂Teen會 Logo 色系（`--brand-orange` `--brand-yellow` `--brand-green` + 原有 `--coral` `--teal` `--sun` `--purple`）
   - **頂部彩條**（綠／黃／橙三色，取自 Logo 底線）→ **Header**（sticky，Logo＋搜尋列（可選「兒童及家庭」／「青年」範圍，送出後導向對應頁並帶入搜尋關鍵字）＋ 6 個圖示捷徑：童心童玩／青嵐紙／會員制度／會訊／中心位置（連到 `/kids#map`）／聯絡我們）
   - **宣傳條**（橙底：「新一期＋活動期間＋現正接受報名」，期間文字讀取職員後台「童心童玩活動期間」設定；**2026-09-25 移除**右側「睇精選活動」按鈕，因對應嘅「精選活動」區塊已刪除）→ **歡迎條**（歡迎語＋「成為會員」捷徑）
   - **輪播**（4 張大 banner：① 秋冬活動季主視覺，含山山／橋橋／石石吉祥物插畫與浮動動畫，小標題／大字標語可由職員後台自訂（`hero.season`／`hero.headline`） ② 童心童玩（**2026-09-25**：3 格活動相片已接駁職員後台上載，`img.kidsSlide1`／`img.kidsSlide2`／`img.kidsSlide3`） ③ 青嵐紙 YouTHINK（活動相片可由職員後台上載 `img.youthHero`） ④ 會員招募，6 秒自動播放、hover 暫停、可左右箭嘴／圓點切換，記住上次瀏覽位置 `localStorage: kt-home-slide`）
   - **快速入口方塊列**（5 格：童心童玩／青嵐紙／個人會員／家庭會員／致電中心）
   - **「01 你想參加邊類活動？」分流區**：兩個入口卡（童心童玩 / 青嵐紙 YouTHINK，插畫可由職員後台上載 `img.doorKids`／`img.doorYouth`）＋「唔肯定揀邊個？」身份提示 chips（小學生／家長／中學生／已畢業），按下後高亮建議卡並顯示提示文字；「記住我的選擇」checkbox → 存 `localStorage: kt-entry-choice`，下次載入自動高亮對應卡
   - （**2026-09-25**：原第「02 精選活動」橫向捲動活動卡區塊已整段移除，連同上方宣傳條「睇精選活動」按鈕；本節編號由 03 順延為 02；隨後「02 認識我哋嘅社區小夥伴」山山／橋橋／石石吉祥物介紹卡區塊亦已整段移除（HTML＋CSS），首頁現只剩「01 你想參加邊類活動？」一個編號區塊；輪播 slide①嘅山山／橋橋／石石浮動裝飾插畫不受影響，維持顯示）
   - **會員方案＋會訊下載**（個人 $29 / 家庭 $60 說明區＋《童心童玩》《青嵐紙》會訊下載連結及封面相片，讀取職員後台上載內容；**2026-09-25 修正**：封面相片先前只讀取標題／期數文字，未有套用職員後台上載嘅封面 Blob，現已接駁 `KTStore.getNewsletter().coverUrl`，上載後前台即時顯示封面相片）
   - **Footer**（深色，Logo／地址電話／開放時間／活動入口捷徑；點擊 Logo 進入 `/admin` 職員登入）
2. **童心童玩活動頁** `/kids`
   - Hero（**頂部「兒童及家庭活動 · OOOO年OO月至OOOO年OO月」期間文字現由職員後台自訂**，不再寫死於前端；標語文字已改為「為觀塘區6至12歲小童及家長而設的興趣班、小組、學習支援、親子及家長活動」）、3 格快速資訊、右上角搜尋框（輸入活動名稱／內容／年齡／對象／類別／地點等關鍵字即時篩選，存 `localStorage: kt-kids-search`）
   - 活動卡 grid（示範資料，來源 `kids-data.js`）、狀態圖例（接受報名／名額緊張／額滿可候補／已額滿／即將開放）；卡片標題**（2026-09-26 新增）**於中文名稱下方以斜體小字顯示英文名稱（`titleEn`，如有）
   - 詳情抽屜（右側滑出）：依狀態顯示對應 CTA。「接受報名／名額緊張」與「額滿・可候補」會直接連到職員後台設定的 **Microsoft Forms** 報名／候補表格連結（`target="_blank"`）；若尚未設定連結，則按鈕停用並顯示「報名表／候補表尚未上載」，改請致電中心。（**2026-09-25**：Microsoft Forms 連結改為全部活動共用同一個，喺「點樣報名／立即報名」區塊統一設定，不再逐個活動個別上載）。**2026-09-26 擴充**：詳情內容改用中心活動資料表格（例如《兒童啟發》系列 P.18 一類的格式）嘅完整編排顯示——中文名稱下方顯示英文名稱（`titleEn`）、簡介下方新增「內容」重點列表（`content`，支援多行）、地點下方如「集散地點」（`meetPlace`）與「活動地點」不同會多顯示一行、費用如有拆分「會員／非會員／優惠」三個數值（`feeMember`／`feeNonMember`／`feeDiscount`／`feeDiscountLabel`）會改用卡片式收費表格顯示並附收費備註（`feeNote`，例：「每位計」），否則沿用單行費用文字（`fee`）；詳情最底新增「負責社工」（`staff`）及「備註」（`note`）提示區塊
   - **「點樣報名／立即報名」四步驟**（**2026-09-25** 由三步改為四步，並新增統一嘅報名按鈕）：① 揀活動 ② 填 Microsoft Forms（按鈕直接連到職員後台設定嘅共用表格連結，留空時顯示「報名表暫未上載」並提示先致電中心） ③ 收留位通知（職員會以 WhatsApp 確認） ④ 到中心繳費（收到 WhatsApp 成功留位通知後 3 個工作天內到中心繳費，逾期名額會讓予候補）
   - **主題分享**：可放上多個主題文字＋相片內容（例如小貼士、活動精選、社區資源），由職員後台上載／匯入，示範資料來源 `kids-data.js`（`KIDS_TOPICS`）
   - **活動回顧**：活動後真實相片＋簡短說明的相片牆，由職員後台上載，示範資料來源 `kids-data.js`（`KIDS_GALLERY`）
   - 會訊卡、報名須知
   - **中心位置**：以 **Google Maps 地圖嵌入**（iframe，免 API 金鑰）顯示觀塘樂Teen會位置，預設依中心地址自動產生，職員後台可自訂地址或直接貼上 Google Maps 嵌入網址；同區塊亦顯示地址、電話、開放時間
   - **社區小夥伴吉祥物**：頁面新增「認識我們嘅社區小夥伴」插畫區塊（山山／橋橋／石石 3 個吉祥物卡片，靈感分別來自大上托山頂花崗岩、安達邨與安泰邨之間的天橋、社區入口石獅子），並於「點樣報名／立即報名」「中心位置」兩個章節標題旁加上小型吉祥物裝飾圖，豐富畫面設計（素材來源：使用者上載的 `mascot 1st design.pdf`，經去背處理後存於 `public/static/mascots/`）
   - **會員優惠（童心童玩專屬）**：新增獨立「會員優惠」區塊（介紹點樣成為會員 + 個人會員 $29／家庭會員 $60 兩張方案卡），內容不再轉載自「青嵐紙」外部網站頁面，改為童心童玩頁面自家維護的內容。**頁首導覽選單「會員制度」連結亦已修正**：在 `/kids` 頁面會連到本頁 `#membership` 區塊（同頁跳轉），不再誤導連到「青嵐紙」青年網站嘅會員頁，避免兒童及家庭會員混淆並誤交青年活動報名表（其他頁面如分流入口頁維持連到青嵐紙會員頁不變）
3. **職員後台** `/admin`
   - 登入（原型密碼比對邏輯寫於前端 `admin.js`，**2026-09-25 起改為比對密碼嘅 SHA-256 雜湊值**，避免密碼以明文形式出現喺原始碼／畫面上；惟本質仍係前端驗證，**上線前必須改為伺服器端驗證**。密碼請向專案負責人查詢，不寫入本文件）
   - 分頁：圖片及插畫（**新增「中心位置地圖」面板**：可輸入地址自動產生 Google Maps，或直接貼上 Google Maps「嵌入地圖」提供的完整網址，即時預覽）／會訊／童心童玩活動／**活動回顧**（新增／編輯／刪除相片、日期、說明）／**主題內容**（新增／編輯／刪除標題、文字內容及相片）／備份及還原
   - **童心童玩活動分頁擴充（2026-09-26 新增）**：
     - **匯入活動資料（.docx）**：分頁標題右側新增「匯入活動資料（.docx）」按鈕，可上載中心慣用嘅活動資料 Word 文件（例如《兒童啟發》系列各分冊格式，每個活動以一個表格呈現，欄位包括「活動編號／活動名稱／Activity Name／活動簡介／日期／時間／活動地點／集散地點／內容／對象／名額／收費（會員／非會員／優惠）／負責社工／備註」）。解析邏輯（`admin.js` 內 `parseDocxActivities`／`parseActTable`）純瀏覽器端執行：用 CDN 載入嘅 **JSZip**（`jszip@3.10.1`）解開 `.docx`（本質為 zip 檔）取出 `word/document.xml`，再用瀏覽器內建 `DOMParser` 解析 OOXML 表格結構（`<w:tbl>`／`<w:tr>`／`<w:tc>`，含 `gridSpan` 合併格處理），逐個表格轉成一個活動物件，追加到活動列表（`id` 自動編號延續，狀態預設「即將開放」，月份會嘗試從日期字串自動推算，例如「24/7-14/8/2026」→「7-8月」）。匯入前會先顯示搵到幾多個活動並要求確認，匯入後仍需人手檢查、調整月份／類別／狀態及上載相片。
     - **手動新增活動表單擴充**：活動編輯彈窗（`#actForm`）新增欄位以配合中心活動資料表格嘅完整結構——「活動編號」（`actNo`）、「Activity Name（英文）」（`titleEn`）、「集散地點」（`meetPlace`，如與活動地點相同可留空）、「內容」（`content`，多行文字方塊）、「收費」改為可拆開填寫「會員價／非會員價／優惠標籤／優惠價／收費備註」（`feeMember`／`feeNonMember`／`feeDiscountLabel`／`feeDiscount`／`feeNote`），儲存時如「費用（顯示文字）」留空會自動用上述欄位組合（例：「會員 $200／非會員 $250／優惠 $160（每位計）」），亦可自行填寫覆蓋；另新增「負責社工」（`staff`）及「備註」（`note`）欄位。「月份」欄位由原本固定 4 個選項的下拉選單改為自由輸入框，方便填入如「7-8月」等跨月或非標準格式。
   - **新增「童心童玩活動期間」面板**（圖片及插畫分頁）：可自行輸入顯示於童心童玩頁頂部的活動期間文字（例如「2026年10月至2027年1月」），不再需要改動程式碼；儲存後前台即時反映，並可一鍵還原預設
   - **新增「點樣報名／立即報名 · Microsoft Forms 連結」面板**（圖片及插畫分頁，**2026-09-25**）：全部童心童玩活動共用同一個 Microsoft Forms 連結，喺此面板統一設定，不再需要為每個活動個別上載（原活動編輯表單嘅「Microsoft Forms 報名表連結」欄位及活動列表「報名表」欄已一併移除）；儲存時驗證須以 `http://` 或 `https://` 開頭，留空時前台「點樣報名／立即報名」按鈕會顯示「報名表暫未上載」並提示先致電中心
   - **新增「首頁輪播主題文字」面板**（圖片及插畫分頁，2026-09-25）：可自訂首頁 `/` 輪播第①張（秋冬活動季主視覺）嘅小標題（例：「觀塘樂Teen會 2026 秋冬活動季」）及大字標語（例：「今個秋冬、一齊玩啲乜好？」，textarea 支援換行），儲存後前台即時反映；留空並按「還原預設」會使用頁面原本文字。**已知限制**：預設文字有特別強調樣式（年份放大、關鍵字橘紅色），自訂文字為純文字輸入，套用後會失去呢啲特別樣式，只顯示一般文字
   - **資料層（2026-09-29 起）**：`kt-store.js` 已由瀏覽器 IndexedDB **改為呼叫伺服器 API**（見下方「資料層架構」），所有裝置／瀏覽器打開網站會讀到同一份資料，不會再因為「換一部電腦」或「傳連結俾其他人」而見到資料消失。
     - **匯出可列印通訊（2026-09-26 新增，2026-09-29 因應資料層搬遷更新相片來源）**：活動列表新增勾選欄（`#actSelAll` 全選／取消全選 + 每行 checkbox），列表上方顯示「已選 N 個活動」即時計數，並提供「匯出可列印通訊」按鈕。按下後會將已勾選嘅活動（連同已上載相片，相片現由 Cloudflare R2 讀取絕對網址帶入）產生一份專門排版嘅可列印 HTML 文件，喺新分頁開啟並自動叫出瀏覽器「列印」對話框（`window.print()`），每個活動獨立一頁（A4，`@page{size:A4;margin:14mm}` + `page-break-after:always`），版面包括相片、雙語名稱、簡介、內容重點、日期／時間／地點／集散地點、對象、名額、收費（拆分會員／非會員／優惠卡片或單行文字）、負責社工及備註，方便直接列印或用瀏覽器「儲存為 PDF」製作實體通訊。未上載相片嘅活動會顯示「未有相片」虛線佔位方格。新增活動（手動填寫或 .docx 匯入）會自動加入已選清單；首次進入分頁預設全選現有活動，之後使用者自行勾選狀態會保留，不會因列表重新整理而被覆蓋。**已知限制**：本功能純瀏覽器端運作，並非產生 PDF 檔案，而係借助瀏覽器原生列印功能（需允許彈出視窗；部分瀏覽器對 `document.write()` 後嘅 `onload` 事件支援不一，已加 400ms 備用計時器叫出列印）。

## URL / 路由
**正式網址（2026-09-29 起）**：https://421ce8a2-d875-4658-a74e-a903f30d1df4.vip.gensparksite.com

| 路徑 | 說明 |
|---|---|
| `/` | 會員分流入口頁 |
| `/kids` | 童心童玩 · 兒童及家庭活動頁 |
| `/admin` | 職員後台（原型示範密碼請向專案負責人查詢，不公開寫於本文件） |
| `/童心童玩.html`、`/admin.html` | 301 轉址至 `/kids`、`/admin`（相容設計稿原檔名連結） |
| `/static/*` | 靜態資源（CSS／JS／logo／favicon），不經 Worker 路由（見 `_routes.json` 排除規則） |

青年活動入口卡連到現有網站（外部連結）：`https://14e1204a-5a66-48ec-bbde-62ea8383b260.vip.gensparksite.com/`

### 後端 API（2026-09-29 新增，取代舊版瀏覽器 IndexedDB）
| 方法 / 路徑 | 說明 |
|---|---|
| `GET /api/kv/:key` | 讀取單一 key 嘅 JSON 值（回應 `{ok,value}`，無資料時 `value:null`） |
| `PUT /api/kv/:key` | 寫入單一 key 嘅 JSON 值（body：`{value:...}`） |
| `DELETE /api/kv/:key` | 刪除單一 key |
| `GET /api/kv-keys` | 列出目前 D1 內全部已存在嘅 key（備份匯出用） |
| `DELETE /api/kv-all` | 清空全部 kv 資料（「還原預設」用） |
| `POST /api/upload` | 上傳圖片／PDF（multipart form-data，欄位名 `file`）到 R2，回應 `{ok,key,url,name,size,type}` |
| `GET /api/file/*` | 讀取已上載嘅 R2 檔案（圖片／PDF 直接顯示或下載） |
| `DELETE /api/file/*` | 刪除已上載嘅 R2 檔案（更換／移除相片時釋放空間） |

## 技術架構
- **框架**：Hono（`src/index.tsx`），透過 Vite `?raw` 匯入三份設計稿還原的靜態 HTML 頁面（`src/pages/*.raw.html`），逐一調整資源路徑（`kt-shared.css`、各 JS、`assets/logo.png` → `/static/...`）與內部連結（`index.html`→`/`、`童心童玩.html`→`/kids`、`admin.html`→`/admin`）。**其中 `entry.raw.html`（首頁 `/`）為獨立頁面，不套用 `kt-shared.css`／`kt-shared.js`，頁首頁尾直接內嵌於頁面 HTML／CSS 中；`kids.raw.html`、`admin.raw.html` 則維持共用 `kt-shared` 頁首頁尾**。舊版首頁備份於 `src/pages/entry.old.raw.html`（未被路由使用，僅供對照）。同一個 `src/index.tsx` 亦掛載上方「後端 API」路由，直接存取 `D1`／`R2` bindings。
- **部署平台**：Cloudflare Pages（Workers 執行環境）+ **Cloudflare D1**（結構化資料）+ **Cloudflare R2**（圖片／PDF 檔案）
- **前端資源**：`public/static/` 下的 `kt-shared.css`、`admin.css`、`kt-shared.js`、`kt-store.js`、`kids-data.js`、`admin.js`、`assets/logo.png`、`favicon.png`
- **資料模型（活動，示範資料 in `kids-data.js`）**：
  ```
  { id, actNo?, title, titleEn?, cat, month, age, who, ages:['p1-2'|'p3-4'|'p5-6'|'parent'],
    date, time, place, meetPlace?, content?, fee, feeMember?, feeNonMember?,
    feeDiscountLabel?, feeDiscount?, feeNote?, staff?, note?,
    quota:int, left:int, status:'open'|'few'|'wait'|'full'|'soon', desc, photo?:image
  }
  ```
  （**2026-09-25**：已移除逐個活動個別的 `formUrl` 欄位；報名／候補按鈕現時統一讀取後台「點樣報名／立即報名」面板設定的共用 Microsoft Forms 連結，見下方 `kids.formUrl` 資料模型。**2026-09-26 擴充**：新增 `actNo`／`titleEn`／`meetPlace`／`content`／`feeMember`／`feeNonMember`／`feeDiscountLabel`／`feeDiscount`／`feeNote`／`staff`／`note` 欄位，對應中心活動資料表格（例如《兒童啟發》系列）嘅完整結構，全部為選填；`fee` 仍保留作為單行顯示文字的 fallback，可由 `feeMember`／`feeNonMember`／`feeDiscount` 自動組合或人手覆寫）
- **資料模型（活動回顧，示範資料 `KIDS_GALLERY` in `kids-data.js`）**：
  ```
  { id, title, date, caption, photo?:image }
  ```
- **資料模型（主題內容，示範資料 `KIDS_TOPICS` in `kids-data.js`）**：
  ```
  { id, title, body, photo?:image }
  ```
- **資料模型（童心童玩活動期間文字，儲存鍵 `kids.period`）**：純字串（例：`"2026年10月至2027年1月"`），無資料時 fallback 至預設值
- **資料模型（中心位置地圖設定，儲存鍵 `map.config`）**：
  ```
  { address?:string, embedUrl?:string }  // 皆留空時使用預設地址 KT_MAP_DEFAULT_ADDR
  ```
- **資料模型（首頁輪播 slide①主題文字，儲存鍵 `hero.season` / `hero.headline`）**：各自純字串（`hero.headline` 可含 `\n` 換行，前台會轉為 `<br>`），皆留空時前台維持頁面預設文字（`觀塘樂Teen會 2026 秋冬活動季` / `今個秋冬、一齊玩啲乜好？`），不會覆蓋預設嘅特別強調樣式
- **資料模型（點樣報名／立即報名共用 Microsoft Forms 連結，儲存鍵 `kids.formUrl`，**2026-09-25** 新增）**：純字串（例：`"https://forms.office.com/r/…"`），留空時 `KTStore.getFormUrl()` 回傳空字串，前台「點樣報名／立即報名」及每個活動詳情抽屜的報名／候補按鈕會顯示「報名表暫未上載」並提示改致電中心
- **儲存服務（2026-09-29 起）**：瀏覽器 `localStorage`（搜尋關鍵字、分流選擇，純前端行為，不涉及後台內容）+ **Cloudflare D1**（結構化 JSON 資料：後台上載的活動／會訊文字／活動回顧／主題內容／地圖設定／首頁輪播主題文字／共用報名表連結，透過 `kv` 表以 key-value 儲存，前端經 `/api/kv/:key` 讀寫）+ **Cloudflare R2**（圖片／PDF 檔案本體，經 `/api/upload` 上載、`/api/file/*` 讀取，D1 內只存返 R2 檔案嘅網址參照 `{__file:true,url,name,size,type}`）。`kt-store.js` 對外介面（`get/set/del/keys/applyImages/getXxx`）保持不變，前台頁面（`entry.raw.html`／`kids.raw.html`）**完全不需要改動**；`KTStore.getGallery()` / `KTStore.getTopics()` 沒有後台資料時會 fallback 到示範資料；`KTStore.getMapEmbedUrl()` 依 `map.config` 產生 Google Maps 嵌入網址；`KTStore.getHeroSeason()` / `KTStore.getHeroHeadline()` / `KTStore.getFormUrl()` 沒有後台資料時回傳空字串。

### 資料層架構圖（2026-09-29 起）
```
瀏覽器（任何人、任何裝置）
  ├─ /admin  職員上載相片／填寫活動 ──┐
  ├─ /kids   讀取活動／相片顯示 ─────┤
  └─ /       讀取首頁內容 ───────────┤
                                     ▼
                        kt-store.js（fetch 包裝，介面不變）
                                     ▼
                    Hono API（src/index.tsx，/api/kv、/api/upload、/api/file）
                                     ▼
                 ┌───────────────────┴───────────────────┐
                 ▼                                        ▼
     Cloudflare D1（kv 表：JSON 結構化資料）   Cloudflare R2（webapp-bucket：相片／PDF 檔案）
     activities / gallery / topics /                圖片、會訊 PDF 本體
     nl.kids / nl.youth / kids.period /
     kids.formUrl / hero.* / map.config /
     img.* 等 key（值可含 R2 檔案網址參照）
```
所有裝置、任何瀏覽器打開網站都會讀到同一份 D1／R2 資料，不會再因為換電腦或分享連結而見到相片／資料消失。

### 由舊版 IndexedDB 升級搬遷現有資料
如你之前（2026-09-29 前）已經喺 `/admin` 上載過相片／填寫過活動資料，呢啲資料仍只存喺你自己嗰部電腦嘅瀏覽器 IndexedDB，**唔會自動出現喺新嘅 D1／R2**。搬遷步驟：
1. 用返舊版程式碼（或本次遷移前嘅備份）打開 `/admin` →「備份及還原」→「匯出 .json」，落嗰部有資料嘅電腦匯出備份檔（相片會以 base64 內嵌喺 .json 入面）。
2. 打開**新版**（已部署 D1／R2 之後）嘅 `/admin` →「備份及還原」→「匯入備份檔」，選返啱啱匯出嗰個 .json。
3. `admin.js` 嘅匯入邏輯（`unpack()`）會自動偵測舊版格式（`{__blob:"data:...;base64,…"}`），將每張相片轉做檔案並上載去 R2，換成新版嘅 `{__file:true,url,...}` 網址參照，再寫入 D1——全程一次性自動完成，唔需要人手逐張相重新上載。相片數量較多時可能需要一段時間，匯入過程請勿關閉頁面。

## 尚未實作 / 上線前必做（沿用設計稿 README 之上線清單）
- [ ] 首頁輪播 slide ②③及分流卡嘅相片佔位，需由職員後台上載真實相片（現已全部接駁 `data-cms-img`：`img.doorKids`／`img.doorYouth`／`img.kidsSlide1`／`img.kidsSlide2`／`img.kidsSlide3`／`img.youthHero`，**2026-09-25** 新增 slide② 3 格）
- [ ] `/kids` 頁目前讀取 `KTStore.getActivities()`（沒有後台資料時 fallback 至 `kids-data.js` 示範資料），建議上線前於後台確認活動排序及內容是否符合預期（**2026-09-25**：首頁原本也有讀取同樣資料顯示「精選活動」區塊，現已整段移除，不再需要）
- [ ] 替換全部示範活動資料（`kids-data.js`）為中心確認之真實資料；並於後台「點樣報名／立即報名 · Microsoft Forms 連結」面板填上真實嘅共用報名表連結（**2026-09-25**：已改為全部活動共用一個連結，不再逐個活動個別填）
- [ ] 替換示範「活動回顧」相片（`KIDS_GALLERY`）及「主題內容」文字／相片（`KIDS_TOPICS`）為真實內容
- [ ] 確認「中心位置」 Google Maps 地址／嵌入網址正確指向真實地點（後台 → 圖片及插畫 → 中心位置地圖面板）
- [ ] 職員後台改為伺服器端登入及權限驗證（現時密碼驗證仍於前端執行，**2026-09-25 起**已改為比對 SHA-256 雜湊值避免明文密碼寫於原始碼，但驗證邏輯本質仍於前端執行，仍只供原型演示，並非正式安全機制）
- [ ] 確認 Microsoft Forms 表格本身已設定好個人資料收集聲明（PICS）及所需欄位（現時報名／候補改由外部 Forms 承接，不再由本站後端接收表單資料）
- [x] ~~會訊 PDF 及圖片改用伺服器／雲端物件儲存（例如 Cloudflare R2）~~ → **2026-09-29 已完成**：全部後台上載的圖片／PDF（活動相片、會訊封面／PDF、回顧相片、主題內容相片）已改由 Cloudflare R2 儲存
- [x] ~~建議 API：GET/PUT /api/content/:key 等~~ → **2026-09-29 已完成**：見上方「後端 API」節（`/api/kv/:key`、`/api/upload`、`/api/file/*` 等），取代舊版純瀏覽器 IndexedDB
- [ ] 「匯入活動資料（.docx）」目前只能辨識與示範文件（《兒童啟發》系列 P.18 格式）相同嘅標籤字眼（如「活動編號：」「活動地點：」等），如中心日後改用唔同措辭或欄位順序嘅範本，需要更新 `admin.js` 內 `parseActTable()` 嘅標籤比對規則（正式上線建議改為伺服器端解析並提供範本下載，減少瀏覽器端解析誤差）
- [x] ~~D1 只有本地 `--local` 開發環境確認跑過，真實雲端 D1／R2 需要執行部署才會建立~~ → **2026-09-29 已完成**：已透過 `gsk hosted deploy`（Genspark 代管 Cloudflare 帳戶）部署，真實雲端 D1（`421ce8a2-d875-4658-a74e-a903f30d1df4-db`）及 R2（`421ce8a2-d875-4658-a74e-a903f30d1df4-r2`）已建立，`0001_create_kv.sql` migration 已套用，`wrangler.jsonc` 內已更新為真實 `database_id`
- [ ] **（2026-09-29 新增）**`/api/upload` 目前未做任何權限驗證，僅依賴 `/admin` 前端密碼項作第一層防線，上線前建議改為伺服器端驗證後才允許上傳（同上方「後台登入」項需求）

## 建議後續開發步驟
1. ~~設計並建立 Cloudflare D1 資料表…取代 kt-store.js 的 IndexedDB 邏輯~~ → **2026-09-29 已完成**：`kv` 表 + R2 已上線（本地 `--local` 環境驗證），前台呼叫介面完全不變。
2. 職員後台登入改為伺服器端 session／JWT 驗證，密碼或帳號存於 Cloudflare 環境變數／KV，不再寫死於前端。（仍待處理，現時 `/api/upload`、`/api/kv/*` 等 API 亦未做登入驗證，任何人知道網址都可以直接呼叫，正式上線前應與呢項一併處理）
3. ~~圖片與 PDF 上傳改接 Cloudflare R2…~~ → **2026-09-29 已完成**：`POST /api/upload` 已接 R2，活動／會訊資料存 R2 物件網址。
4. 定期檢查 Microsoft Forms 的回應，或視需要改用 Power Automate／Webhook 將表單回應同步到中心內部系統或通知職員。
5. ~~執行實際 Cloudflare 部署，建立正式雲端 D1／R2 資源~~ → **2026-09-29 已完成**：已透過 Genspark 代管 Cloudflare 帳戶（`gsk hosted deploy`）部署，真實 D1／R2 已建立並套用 migration，`wrangler.jsonc` 已更新為真實 `database_id`。
6. **（2026-09-29 新增）**如中心已喺舊版（IndexedDB）`/admin` 上載過相片／活動等資料，現時部署已完成，請用「備份及還原」→「匯出 .json」（舊版程式碼）匯出，再用新版「匯入備份檔」一次性自動搬遷去 D1／R2（詳見上方「資料層架構」→「由舊版 IndexedDB 升級搬遷現有資料」）。

## 使用者導覽（原型示範）
1. 開啟首頁 `/`，選擇「童心童玩」（兒童及家庭）或「青嵐紙 YouTHINK」（青年，外部連結）。
2. 進入 `/kids` 後可用右上角搜尋框輸入活動名稱、內容、年齡等關鍵字快速找到活動，點卡片開啟右側詳情抽屜；按「前往 Microsoft Forms 報名／登記候補」會在新分頁開啟職員後台統一設定的共用 Microsoft Forms 連結完成報名。頁面下方「點樣報名／立即報名」區塊亦有同一個報名按鈕及四步驟說明（揀活動 → 填 Microsoft Forms → 收留位通知 → 到中心繳費），另有「主題分享」（小貼士／活動精選等文章）、「活動回顧」（相片牆，點擊相片可放大並以←/→切換）及「中心位置」（Google Maps 嵌入地圖／地址／開放時間）。
3. 職員可到 `/admin`（密碼請向專案負責人查詢，僅原型示範）上載分流卡插畫、主視覺相片、會訊封面／PDF，管理童心童玩活動列表（新增／編輯／刪除／改狀態；可手動填寫完整活動資料，或按「匯入活動資料（.docx）」直接上載中心慣用嘅活動資料 Word 文件一次過匯入多個活動），並於「圖片及插畫」分頁的「點樣報名／立即報名 · Microsoft Forms 連結」面板填入全部活動共用的 **Microsoft Forms 報名表連結**；亦可在「活動回顧」分頁上載相片及說明、在「主題內容」分頁新增／編輯多個主題文章（標題＋文字＋相片）、在「圖片及插畫」分頁的「中心位置地圖」面板設定地址或 Google Maps 嵌入網址，所有變更即時反映在前台頁面（僅限同一瀏覽器）。

## Deployment
- **平台**：Cloudflare Pages（Hono + Vite）+ **Cloudflare D1**（結構化資料）+ **Cloudflare R2**（圖片／PDF），透過 **Genspark 代管 Cloudflare 帳戶**（`gsk hosted deploy`）部署
- **正式網址**：https://421ce8a2-d875-4658-a74e-a903f30d1df4.vip.gensparksite.com
- **狀態**：✅ **已正式部署**（2026-09-29）。真實雲端 D1（`421ce8a2-d875-4658-a74e-a903f30d1df4-db`，database_id `303eee69-50f3-401e-ba78-b74c18a0c6cb`）及 R2（`421ce8a2-d875-4658-a74e-a903f30d1df4-r2`）已建立，`0001_create_kv.sql` migration 已套用，`wrangler.jsonc` 已更新為真實 `database_id`／`bucket_name`；沙盒內仍以 PM2 + wrangler pages dev（`--local`）運行於 port 3000 作本地開發預覽，與正式雲端資料完全分離
- **技術棧**：Hono + TypeScript + Vite + Cloudflare Workers（Pages）+ D1 + R2
- **最後更新**：2026-09-29（**資料層由瀏覽器 IndexedDB 遷移至 Cloudflare D1 + R2，並完成正式雲端部署**：新增 `migrations/0001_create_kv.sql`（單一 `kv` 鍵值表）、`wrangler.jsonc` 加入 `d1_databases`／`r2_buckets` binding；`src/index.tsx` 新增後端 API（`/api/kv/:key`、`/api/kv-keys`、`/api/kv-all`、`/api/upload`、`/api/file/*`）；`kt-store.js` 由直接操作 IndexedDB 改為呼叫上述 API（對外介面不變，前台 `entry`／`kids` 頁面零改動）；`admin.js` 全部相片／PDF 上載邏輯改為送去 `/api/upload`（存 R2），並新增舊版 IndexedDB 備份（base64 相片）匯入時自動搬遷去 R2 嘅相容邏輯。解決咗「職員喺自己電腦上載嘅相片／資料，傳連結俾其他人開會消失」嘅問題——而家所有人、任何裝置打開網站都會讀到同一份 D1／R2 資料。已用 Playwright 端對端測試驗證（本地 `--local` 環境）：後台上載相片→存入 R2→另一個全新瀏覽器 context 讀取成功；匯出可列印通訊、備份匯出／匯入、舊版備份自動升級搬遷全部功能正常，零錯誤。**隨後透過 `gsk hosted deploy`（Genspark 代管 Cloudflare 帳戶）完成正式雲端部署**：D1 migration 已於遠端資料庫套用、R2 bucket 已建立，並以 curl 直接對正式網址測試 `/api/kv/*`（PUT／GET／DELETE）及 `/api/upload`＋`/api/file/*`（上載、讀回、刪除）全部通過，確認真實雲端環境運作正常。)

### 舊版更新記錄
- 2026-09-26：職員後台童心童玩活動分頁新增「匯出可列印通訊」功能：活動列表新增勾選欄＋全選／取消全選＋已選數量計數，按「匯出可列印通訊」會將已勾選活動連同已上載相片產生一份 A4 分頁嘅可列印 HTML 文件，喺新分頁自動叫出瀏覽器列印，方便直接列印或儲存為 PDF 製作實體通訊；新增／匯入嘅活動會自動加入已選清單
- 2026-09-26（較早）：職員後台童心童玩活動分頁新增「匯入活動資料（.docx）」功能，可直接上載中心慣用嘅活動資料 Word 文件表格，瀏覽器端用 JSZip + DOMParser 解析 OOXML 表格並自動轉成活動資料，一次匯入多個活動；活動編輯表單擴充新增「活動編號」「Activity Name（英文）」「集散地點」「內容」及可拆分嘅「會員／非會員／優惠」收費欄位、「負責社工」「備註」；「月份」欄位由固定下拉選單改為自由輸入框；`/kids` 前台活動卡片及詳情抽屜改用上述擴充欄位以更貼近中心活動資料表格嘅編排顯示，包括雙語名稱、內容重點列表、集散地點、卡片式三段收費表及負責社工／備註提示區塊；示範活動資料 `kids-data.js` 已更新為兩個真實匯入示範活動
- 2026-09-25：首頁重新設計；新增首頁輪播主題文字後台編輯功能；移除首頁「精選活動」區塊及對應宣傳條按鈕；新增輪播第③張青年活動相片後台上載欄位；修正會訊封面相片無法顯示問題；職員後台密碼改用雜湊比對，不再明文出現於原始碼／文件；新增輪播第②張童心童玩 3 格活動相片後台上載欄位；移除首頁「認識我哋嘅社區小夥伴」吉祥物介紹區塊；童心童玩 Microsoft Forms 報名連結改為全部活動共用同一個，於「點樣報名」後台面板統一設定；「點樣報名」改名「點樣報名／立即報名」並由三步驟改為四步驟，新增「收留位通知（WhatsApp 確認）」步驟
