# aaron.wang — 個人作品集網站

React 19 + Vite 的個人網站，主題是「光點圖譜」（光點＝知識圖譜節點）。部署在 GitHub Pages 的子路徑 `/aaron.wang/`，沒有後端，內容全部是 build 時靜態 import 的 JS 資料。

## 技術棧

- React 19 + React Router v7（data router：`createBrowserRouter` + `RouterProvider`，帶 `basename`）
- Vite 8（Rolldown）+ `@vitejs/plugin-react`，設定檔為 `vite.config.mjs`
- Tailwind CSS 4 只用來提供 preflight；樣式是手寫 CSS + design tokens
- three.js 只用在桌機的 Hero 圖譜（`heroScene.js`），動態載入成獨立 chunk；其他檔案不要 import three
- FontAwesome（`@fortawesome/react-fontawesome`，具名 import 才能 tree-shake）
- 無 TypeScript、無測試框架、無 ESLint/Prettier 設定

## 目錄結構

- `src/main.jsx`：進入點與路由（`/`、`/work/:slug`、`/projects`、`*`），全部包在 `Layout` 之下
- `src/content/`：網站內容，每個欄位都是 `{ zh, en }` 雙語物件
  - `profile.js`：基本資料、Now、Hero 底部的成果數字（`facts`）與 Hero 右側作品圖譜的節點座標（`heroGraph`；`z` 是 3D 深度，改座標或深度後要檢查文字有沒有重疊）
  - `work.js`：作品卡片與案例頁側欄資料（年份、角色、技術、連結）；`featured` 決定是否出現在首頁
  - `articles.js`：案例頁的文章內文，依 slug 對應，以 `h`／`p`／`list`／`steps`／`note`／`stats`／`figure`／`chart` 區塊組成；`h` 會自動進目錄。案例頁以 `React.lazy` 拆成獨立 chunk
  - `diagrams.js`：文章裡 `chart` 區塊用的架構圖與流程圖資料（節點座標、連線、雙語標籤），由 `ArticleChart.jsx` 繪製；手機上圖維持最小寬度、在框內左右捲動
  - `private/`：友達光電的作品、文章與含友達作品的 Hero 圖譜。列在 `.gitignore`，不 commit、不部署；`work.js`、`articles.js`、`profile.js` 以 `import.meta.glob` 讀取，資料夾不存在時退回只有個人作品的公開版（首頁說明改用 `work.leadPersonal`）。取得公司同意前不要把這些內容搬回公開檔案
  - `blocks.js`：文章區塊產生器（`h`、`p`、`chart`…），公開與私有文章共用
  - `experience.js`：工作經歷與學歷（`kind: "edu"`），公司全名、地點依 LinkedIn
  - `more.js`：分享、技術棧、獲獎
- `src/i18n/`：`LanguageProvider`（`t()` 取內容、`ui()` 取介面字串）與 `strings.js`
- `src/theme/useTheme.js`：主題切換（system / light / dark）
- `src/templates/`：頁面與元件（`.jsx`，PascalCase）
- `src/styles/`：元件 CSS，相關的小元件共用一份
  - `Sections.css`：首頁各區塊
  - `Work.css`：作品卡、示意圖、案例頁
- `src/utils/preload.js`：案例頁 chunk 的預先載入（首頁閒置時、滑到作品連結時）
- `src/utils/heroScene.js`：Hero 圖譜的 three.js 場景；`useHeroScene.js` 決定何時載入、何時退回 SVG
- `src/utils/useMotionPaused.js`：Hero 圖譜的暫停鍵狀態（`localStorage` 的 `motion`）
- `src/utils/basePath.js`：`withBasePath()`、`routerBasename`
- `public/images/`：執行期以 `withBasePath()` 參照的圖；`src/images/`：build 時 import 的 icon

## 關鍵慣例

**內容改 `src/content/`，不要寫死在元件裡**

新增文案時一定要同時寫 `zh` 與 `en`。元件裡用 `t(item.title)` 取內容，用 `ui("key")` 取介面字串（新增 key 時兩種語言都要補）。

**Design tokens（`src/index.css`）**

只用 `--bg`、`--surface`、`--surface-2`、`--border`、`--text`、`--text-muted`、`--light`、`--light-ink`、`--signal`、`--glow` 這些變數，不要寫死色碼。

- `--light`（琥珀）只用在「光」的位置：節點、主要 CTA、目前位置。
- 琥珀色用在文字時改用 `--light-ink`，淺色主題才有足夠對比。
- `--signal`（青）只用在連線與技術標籤。

深色與淺色兩套 token 要同步修改。它們分別定義在 `:root`、`@media (prefers-color-scheme: light)` 與 `:root[data-theme=…]`。

**主題與語言的 key**

`localStorage` 的 `theme`、`lang` 在兩個地方共用，要一起改：
- `index.html` 的 inline script：在渲染前套用，避免閃色
- `useTheme.js` 與 `LanguageProvider.jsx`

讀寫 localStorage 一律包 try/catch。

**Base path 一律走 `withBasePath()`**

執行期參照 `public/` 的資源必須包 `withBasePath()`，否則在 GitHub Pages 子路徑下會 404。`src/images/` 的 icon 用 `import.meta.glob`，而且要列出確切檔名；用 `*` 會把沒用到的檔案也打包進去。

**站內連結**

用 React Router 的 `<Link>`。要連到首頁區塊時寫 `to={{ pathname: "/", hash: "#work" }}`，捲動由 `Layout` 處理：換頁直接跳到位置，同頁錨點才平滑捲動。換頁的連結加 `viewTransition`（0.2 秒交叉淡化）；同一頁內的錨點不要加。

**動畫與可存取性**

- 不做捲動淡入：內容一律直接顯示。Hero 進場與數字計數每次造訪只跑一次（回首頁不重播）。
- 主題切換用 View Transitions 從按鈕處圓形擴散（`useTheme.js`，不支援或 reduced-motion 時直接切換）；按鈕圖示 `ThemeIcon` 以 CSS 變形在太陽、月亮、半圓之間轉換。
- 動態只有一個主題：光沿著關係傳遞。新增動畫時要說得出它表達什麼關係或結果，不加純裝飾的循環。
- Hero 圖譜：WebGL 只畫光點與連線，文字、連結、焦點框仍是 SVG。1024px 以上、有滑鼠、沒開 reduced-motion 與省流量才載入 3D，失敗就退回 SVG。`?hero=2d` 強制 SVG，`?hero=3d` 允許軟體算圖（測試用）。
- Hero 圖譜每 8 秒傳一次光，並有很慢的擺動，所以一定要有暫停鍵；暫停後停止重畫。指到作品時，光先到它的技術，再到共用技術的作品，SVG 版的狀態要一致（`is-lit`、`is-near`、`is-dim`）。
- `LightGraph` 背景平時靜止、不用琥珀色，只有滑鼠靠近時點亮，淡去後停止重畫；`prefers-reduced-motion` 或 `saveData` 時只畫靜態圖。
- 作品卡的示意圖只在 hover 或鍵盤聚焦時播放，案例頁的示意圖播一次；文章流程圖用滑鼠指到節點時標出相連的部分。
- 進案例頁時一次只接續一個元素：從圖譜是光點（`work-light`），從卡片是示意圖（`work-diagram`），由連結的 `state.from` 決定。`view-transition-name` 只在點下時加上，因為畫面外的元素也會被轉場抓到。
- `index.css` 在 reduced-motion 時會關閉所有動畫，轉場只留整頁淡化。
- 互動元件用 `<button>` 或 `<a>`，觸控目標至少 44px。

**個資**

網站不放電話、住址、生日、薪資、證件。友達的專案只寫問題、角色與成果。

## 指令

```bash
npm run dev      # 本機開發（根路徑 /）
npm run build    # 產出 dist/
npm run preview  # 以 /aaron.wang/ 子路徑預覽 build 結果
```

沒有測試指令，改動後以 `npm run build` 驗證，並用 `npm run preview` 檢查子路徑與兩種主題、兩種語言。

## 部署

推到 `master` 會觸發 `.github/workflows/master.yml`，Node 版本讀自 `.nvmrc`。流程是：

1. build
2. 把根目錄的 `404.html` 複製到 `dist/`
3. 用 `peaceiris/actions-gh-pages` 發佈

`404.html` 是 SPA 深層連結的轉址：它把 `/aaron.wang/work/x` 轉成 `/aaron.wang/?/work/x`，再由 `index.html` 的 script 還原成原本的網址。repo 子路徑若有變動，要同時調整 `404.html` 的 `pathSegmentsToKeep` 與 `vite.config.mjs` 的 `base`。
