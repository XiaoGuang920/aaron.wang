# CLAUDE.md

專案架構、慣例與部署細節與 Copilot 共用同一份文件，維護時只改那一份：

@.github/copilot-instructions.md

以下是只給 Claude Code 的補充。

## 回覆與溝通

- 使用者以繁體中文溝通，回覆與註解用繁體中文；程式碼識別字、commit message 維持英文。

## 驗證方式

- 沒有測試與 lint。改動後至少跑 `npm run build`；動到路由、`public/` 資源或 base path 時再跑 `npm run preview`，在 `http://localhost:4173/aaron.wang/` 確認子路徑行為。
- 視覺改動要實際開瀏覽器看（含手機寬度與 `prefers-reduced-motion`），不要只憑程式碼判斷。
- 改 `src/styles/*.css` 後若 build 報 `Cannot apply unknown utility class`，先檢查檔頭的 `@reference "../index.css";`。

## 專案 skills（`.claude/skills/`）

第三方 skill 以原樣放在 `.claude/skills/`，來源與版本記錄於 [.claude/SKILLS.md](.claude/SKILLS.md)。依任務選用：

| 任務 | Skill |
| --- | --- |
| 新頁面 / 區塊的視覺方向、避免模板感 | `frontend-design`、`design-taste-frontend` |
| 配色、字體搭配、UX 規則查詢 | `ui-ux-pro-max`（需 `python3`） |
| 以 Apple HIG 審視版面、排版、深色模式、無障礙 | `apple-design` |
| 參考知名品牌的設計系統（Apple、Linear、Vercel…） | `awesome-design-md` |
| React 元件效能、re-render、bundle 大小 | `vercel-react-best-practices` |
| 元件拆分與組合 API | `vercel-composition-patterns` |
| UI 程式碼的可存取性 / 介面規範審查 | `web-design-guidelines` |
| 用 Playwright 實際操作頁面、截圖驗證 | `webapp-testing` |
| Core Web Vitals、載入效能 | `performance-optimization` |

設計類 skill 彼此風格主張不同；同一次改動只採用一套方向，並以本站既有的 `--clr-*` 色彩變數與元件 CSS 為準，不要整站換風格，除非使用者要求。
