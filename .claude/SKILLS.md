# 專案 skills 來源

`.claude/skills/` 內容較大（約 50MB，含 taste-skill 的素材），已列入 `.gitignore`，不進版控。換機器時依下表重新抓取（皆為 2026-11-26 的 `main` 淺層 clone）。

| Skill 目錄 | 來源 | Commit |
| --- | --- | --- |
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills) `skills/frontend-design` | e4bb5d9 |
| `webapp-testing` | [anthropics/skills](https://github.com/anthropics/skills) `skills/webapp-testing` | e4bb5d9 |
| `apple-design` | [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill)（根目錄，去掉 README/AGENTS/GEMINI） | 0ee7d11 |
| `ui-ux-pro-max` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) `.claude/skills/ui-ux-pro-max` | 0170613 |
| `design-taste-frontend` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) `skills/taste-skill` | d1a2bb4 |
| `awesome-design-md` | [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) `design-md/` → `brands/`；`SKILL.md` 為本專案自寫的入口 | fcc7028 |
| `vercel-react-best-practices` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) `skills/react-best-practices` | 5a37a63 |
| `vercel-composition-patterns` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) `skills/composition-patterns` | 5a37a63 |
| `web-design-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) `skills/web-design-guidelines` | 5a37a63 |
| `frontend-ui-engineering`、`performance-optimization`、`karpathy-guidelines` | 複製自 repo 根目錄的 `skills/`（同樣已 gitignore） | — |

`ui-ux-pro-max` 的搜尋腳本需要 `python3`；`webapp-testing` 需要 Python 版 Playwright（`pip install playwright && playwright install chromium`）。
