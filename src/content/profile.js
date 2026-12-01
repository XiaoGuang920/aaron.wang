// 個人基本資料與首頁文案。不放電話、住址、生日等個資。
export const profile = {
  name: { zh: "王仁哲", en: "Aaron Wang" },
  altName: { zh: "Aaron Wang", en: "王仁哲" },
  role: {
    zh: "高級軟體工程師 · 雲端架構師",
    en: "Senior Software Engineer · Cloud Architect",
  },
  org: { zh: "現任職於友達光電", en: "Currently at AUO" },
  intro: {
    zh: "我打造讓 AI Agent 可靠運作的系統：從雲端架構、資料管線，到讓 Agent 讀懂企業資料的知識圖譜。",
    en: "I build systems that let AI agents work reliably: cloud architecture, data pipelines, and knowledge graphs that help agents understand enterprise data.",
  },
  email: "aaron.wang890920@gmail.com",
  github: "https://github.com/XiaoGuang920",
  linkedin: "https://www.linkedin.com/in/aaron-wang-b68905226",
  // TODO: 換成站內公開版 PDF（移除電話與地址）後改為 withBasePath("/aaron-wang-resume.pdf")
  resume: "https://drive.google.com/file/d/1Xr9zRB7Ts6IJDL2_L-ntQvdlJedMS7vV/view?usp=sharing",
};

export const focus = [
  {
    id: "ontology",
    title: { zh: "從 RAG 走到本體論", en: "From RAG to ontology" },
    body: {
      zh: "相似的文字片段找不出資料之間的關係。我們把企業資料建成本體論與知識圖譜，讓 Agent 先理解關係，再自己決定要呼叫哪些工具。",
      en: "Similar text chunks can't tell an agent how data relates. We model enterprise data as an ontology and knowledge graph so the agent understands the relationships before it decides which tools to call.",
    },
  },
  {
    id: "cost",
    title: { zh: "Coding Agent 的成本工程", en: "Cost engineering for coding agents" },
    body: {
      zh: "從輸入、輸出、檢索、迭代四個面向拆解 token 成本：prompt cache、工具按需載入、輸出過濾與 context 管理。",
      en: "Token cost broken down by input, output, retrieval and iteration, then cut with prompt caching, on-demand tool loading, output filtering and context management.",
    },
  },
  {
    id: "security",
    research: true,
    title: { zh: "AI Agent 的安全與異常偵測", en: "Security and anomaly detection for agents" },
    body: {
      zh: "Agent 會自己呼叫工具、存取資料，提示注入可能讓它越權或外洩。我想讓 Agent 的每一步都能被檢查、被解釋。",
      en: "Agents call tools and read data on their own, so a prompt injection can push them past their permissions or leak data. I want every step an agent takes to be checkable and explainable.",
    },
  },
];

// Hero 底部的成果數字。−90% 與 +50% 已寫在經歷時間軸，這裡不重複。
export const facts = [
  { value: 40, prefix: "−", suffix: "%", label: { zh: "Coding Agent token 用量", en: "Coding-agent token usage" } },
  { value: 400, suffix: "+", label: { zh: "位同仁聽過我的共學會分享", en: "Colleagues at my internal talks" } },
  { value: 50, prefix: "~", label: { zh: "位部級以上主管使用我做的決策系統", en: "Senior managers using my decision tool" } },
  { value: 5, prefix: "~", label: { zh: "年業界開發經驗", en: "Years shipping software" } },
];

// Hero 右側的光點圖譜：中心是我，琥珀節點是作品（可點進案例），灰色節點是用到的技術。
// 座標在 600×520 的 viewBox 裡；label 決定文字放在節點的哪一側。
// z 是 3D 版的深度（正值靠近鏡頭），技術會跟著所屬作品的深度；改座標或 z 時，要看轉動時文字有沒有重疊。
// 公開版只有個人作品；private/work.js 若有 heroGraph（含友達作品）會取代這份。
const privateGraph = Object.values(import.meta.glob("./private/work.js", { eager: true }))[0]?.heroGraph;

const publicGraph = {
  works: [
    { slug: "hajimi", x: 415, y: 160, z: 90, label: "right", name: { zh: "哈基咪", en: "Hajimi" } },
    { slug: "wall", x: 150, y: 215, z: -150, label: "left", name: { zh: "Wall 手言合", en: "Wall" } },
    { slug: "review-assistant", x: 430, y: 345, z: -150, label: "right", name: { zh: "奧客終結者", en: "Review assistant" } },
  ],
  skills: [
    { id: "Random Forest", x: 40, y: 120, label: "above-start", works: ["wall"] },
    { id: "MediaPipe", x: 60, y: 340, label: "below", works: ["wall"] },
    { id: "Laravel", x: 215, y: 75, label: "above", works: ["wall", "review-assistant"] },
    { id: "Python", x: 290, y: 455, label: "below", works: ["wall", "review-assistant"] },
    { id: "Vue 3", x: 360, y: 55, label: "above", works: ["hajimi"] },
    { id: ".NET", x: 530, y: 75, label: "above", works: ["hajimi"] },
    { id: "PostgreSQL", x: 535, y: 190, label: "below", works: ["hajimi"] },
    { id: "ChatGPT API", x: 535, y: 285, label: "above", works: ["review-assistant"] },
    { id: "Selenium", x: 540, y: 440, label: "below", works: ["review-assistant"] },
  ],
};

export const heroGraph = privateGraph ?? publicGraph;
