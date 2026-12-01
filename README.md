# aaron.wang

王仁哲（Aaron Wang）的個人網站：https://xiaoguang920.github.io/aaron.wang/

我是軟體工程師，主要做 AI Agent、知識圖譜、資料管線與雲端架構。網站放我的經歷、作品案例與分享。視覺主題是「光點圖譜」，每個作品是一個節點，連線是它用到的技術。指到作品時，光會沿著連線傳到它的技術，以及共用這些技術的其他作品。

網站有中文與英文兩種語言，也有深色與淺色兩套主題，預設跟著系統設定。

## 網站內容

- 首頁：作品圖譜、成果數字、現在關注的主題、工作經歷、分享與發表、技術棧、獲獎與聯絡方式。
- 作品案例（`/work/:slug`）：每件作品一篇文章，附目錄、閱讀時間，以及用 SVG 畫的架構圖與流程圖。
- 作品總覽（`/projects`）。

## 技術

- React 19，React Router 7（data router）
- Vite 8
- 手寫 CSS 與 design tokens；Tailwind CSS 4 只提供 preflight
- three.js：桌機的首頁作品圖譜，首屏之後才載入；手機、開啟減少動態效果或 WebGL 無法使用時改用 SVG
- FontAwesome、simple-icons
- 部署在 GitHub Pages

網站沒有後端，所有內容都是 build 時靜態 import 的 JS 模組。

## 本機開發

Node 版本記在 `.nvmrc`。

```bash
npm install
```

```bash
npm run dev
```

開發模式在根路徑 `/` 執行。要確認部署在子路徑 `/aaron.wang/` 時的行為，先 build 再預覽：

```bash
npm run build
```

```bash
npm run preview
```

預覽網址是 http://localhost:4173/aaron.wang/。

## 專案結構

```
src/
  content/      網站內容（中英雙語）
  i18n/         語言切換與介面字串
  theme/        主題切換
  templates/    頁面與元件
  styles/       元件 CSS
  utils/        3D 圖譜場景、base path、預先載入
  images/       build 時 import 的技術 icon
public/         favicon、manifest、作品圖片
404.html        GitHub Pages 深層連結轉址
```

## 修改內容

文字都在 `src/content/`，不寫在元件裡。每個欄位都是 `{ zh, en }`，兩種語言要一起改。

| 檔案 | 內容 |
| --- | --- |
| `profile.js` | 基本資料、首頁介紹、成果數字、Hero 作品圖譜 |
| `work.js` | 作品卡片與案例頁側欄（年份、角色、技術、連結） |
| `articles.js` | 案例文章，由 `h`、`p`、`list`、`steps`、`note`、`stats`、`figure`、`chart` 區塊組成 |
| `diagrams.js` | 文章裡的架構圖與流程圖：節點座標、連線、雙語標籤 |
| `experience.js` | 工作經歷與學歷 |
| `more.js` | 分享、技術棧、獲獎 |

介面上的固定字串（按鈕、標題）在 `src/i18n/strings.js`。

公司專案的案例放在 `src/content/private/`。這個資料夾列在 `.gitignore`，不會進 repo，也不會被部署；資料夾不存在時，網站只顯示個人作品。

更細的慣例，例如色彩 token 的用法、base path 與無障礙要求，寫在 [.github/copilot-instructions.md](.github/copilot-instructions.md)。

## 部署

推到 `master` 後，GitHub Actions（`.github/workflows/master.yml`）會 build，把 `404.html` 複製進 `dist/`，再發佈到 `gh-pages` 分支。

GitHub Pages 沒有 SPA fallback，所以由 `404.html` 把 `/aaron.wang/work/x` 這類網址轉成 `/aaron.wang/?/work/x`，再由 `index.html` 還原成原本的路徑。如果 repo 名稱改了，要同時修改 `404.html` 的 `pathSegmentsToKeep` 與 `vite.config.mjs` 的 `base`。
