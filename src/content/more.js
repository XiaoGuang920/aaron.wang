// 分享、技術棧與獲獎。
// TODO: 共學會簡報若有可公開的版本，補上 link。
export const talks = [
  {
    id: "smart-token",
    kind: { zh: "友達共學會", en: "AUO study group" },
    year: "2026",
    title: { zh: "Smart Token：Coding Agent 高效使用 token 策略", en: "Smart Token: using coding-agent tokens efficiently" },
    body: {
      zh: "從輸入、輸出、檢索與迭代四個面向拆解 Coding Agent 的 token 成本，再整理出高效使用 token 的策略。",
      en: "A breakdown of coding-agent token cost across input, output, retrieval and iteration, and strategies for spending tokens efficiently.",
    },
  },
  {
    id: "ai-smart-workflow",
    kind: { zh: "友達共學會 · 2 場", en: "AUO study group · 2 sessions" },
    year: "2025",
    title: { zh: "AI Smart 工作流：用 AI 打造高效的工作流程", en: "AI Smart Workflow: building efficient workflows with AI" },
    body: {
      zh: "分享如何有效運用 AI，把日常工作串成省時又可靠的 AI 工作流程。",
      en: "How to use AI effectively and turn everyday work into fast, dependable AI workflows.",
    },
  },
  {
    id: "wall-paper",
    kind: { zh: "研討會論文", en: "Conference paper" },
    year: "2022",
    title: { zh: "Wall 手言合：多樣互動式展示牆", en: "Wall: a multi-modal interactive display wall" },
    body: {
      zh: "第十三屆前瞻管理學術與產業趨勢研討會發表。",
      en: "Presented at the 13th Forward-Looking Management Academic and Industry Conference.",
    },
  },
  {
    id: "github",
    kind: { zh: "開源", en: "Open source" },
    year: "GitHub",
    title: { zh: "XiaoGuang920", en: "XiaoGuang920" },
    body: {
      zh: "個人專案與這個網站的原始碼。",
      en: "Side projects, and the source of this site.",
    },
    link: "https://github.com/XiaoGuang920",
  },
];

// icon 對應 src/images/ 內的檔名，沒有就只顯示文字
// icon：src/images 的品牌 icon（mono 表示單色，跟著文字色）；glyph：概念類項目用的 FontAwesome icon
export const stack = [
  {
    id: "ai",
    title: { zh: "AI 與資料", en: "AI & data" },
    items: [
      { name: "LLM apps", glyph: "chat" },
      { name: "AI Agent", glyph: "robot" },
      { name: "Databricks", icon: "databricks.svg" },
      { name: "Apache Spark", icon: "spark.svg" },
      { name: "Knowledge Graph", glyph: "graph" },
      { name: "Ontology", glyph: "tree" },
      { name: "RAG", glyph: "search" },
      { name: "MCP", icon: "mcp.svg", mono: true },
    ],
  },
  {
    id: "cloud",
    title: { zh: "雲端與維運", en: "Cloud & ops" },
    items: [
      { name: "AWS", icon: "aws.svg" },
      { name: "Azure", icon: "azure.svg" },
      { name: "GCP", icon: "gcp.svg" },
      { name: "Docker", icon: "docker.svg" },
      { name: "Blue-green deploy", glyph: "swap" },
      { name: "Observability", glyph: "chart" },
      { name: "JMeter", icon: "jmeter.svg" },
    ],
  },
  {
    id: "backend",
    title: { zh: "後端", en: "Backend" },
    items: [
      { name: "Python", icon: "python.svg" },
      { name: "Node.js", icon: "nodejs.svg" },
      { name: ".NET", icon: "dotnet.svg" },
      { name: "PHP", icon: "php.svg" },
      { name: "Laravel", icon: "laravel.svg" },
      { name: "MySQL", icon: "mysql.svg" },
      { name: "Redis", icon: "redis.svg" },
      { name: "RabbitMQ", icon: "rabbitmq.svg" },
      { name: "Elasticsearch", icon: "elasticsearch.svg" },
    ],
  },
  {
    id: "frontend",
    title: { zh: "前端", en: "Frontend" },
    items: [
      { name: "React", icon: "react.svg" },
      { name: "Vue.js", icon: "vue.svg" },
      { name: "TypeScript", icon: "typescript.svg" },
    ],
  },
];

export const recognition = [
  {
    year: "2026",
    title: { zh: "Databricks Certified Data Engineer Professional", en: "Databricks Certified Data Engineer Professional" },
  },
  {
    year: "2022",
    title: { zh: "Pershing Techathon「有點意思」銅賞", en: "Bronze award, Pershing Techathon" },
  },
  {
    year: "2022",
    title: { zh: "InnoServe 資訊應用服務創新競賽決賽入圍", en: "Finalist, InnoServe Information Service Innovation Contest" },
  },
  {
    year: "2022",
    title: { zh: "第十三屆前瞻管理學術與產業趨勢研討會論文發表", en: "Paper, 13th Forward-Looking Management Conference" },
  },
];
