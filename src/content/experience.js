// 工作經歷與學歷，新的在前。stage 是該階段的角色主線；kind: "edu" 是學歷。
// 公司全名、地點與工作型態依 LinkedIn。
export const experience = [
  {
    id: "auo",
    company: { zh: "友達光電", en: "AUO Corporation" },
    title: { zh: "高級軟體工程師", en: "Senior Software Engineer" },
    start: "2025-06",
    end: null,
    note: {
      zh: "新竹・現場｜2026/10 由軟體工程師晉升",
      en: "Hsinchu, on-site · Promoted from Software Engineer, Oct 2026",
    },
    stage: { zh: "系統負責人與技術領導", en: "System owner and technical lead" },
    points: {
      zh: [
        "五人團隊的系統端主要負責人，從需求、架構到部署維運一手包辦。",
        "在 AWS、Azure、GCP 上設計高可用架構，同時把成本控制好。",
        "把報表做成可重複使用的產品方案，提供易於整合的客戶端套件，並開發 AI 互動式報表。",
        "導入遙測、監控與藍綠部署，推動敏捷開發，帶其他成員一起成長。",
        "沒有專職 PM 時，爭取讓工程師參與需求會議，直接聽第一線痛點。",
      ],
      en: [
        "System-side lead on a five-person team, from requirements and architecture through deployment and operations.",
        "Designed high-availability architectures on AWS, Azure and GCP while keeping costs in check.",
        "Turned reporting into a reusable product with an easy-to-embed client package, and built AI-driven interactive reports.",
        "Introduced telemetry, monitoring and blue-green deploys, pushed for agile practice and helped teammates grow.",
        "With no dedicated PM, got engineers into requirements meetings to hear users' pain points first-hand.",
      ],
    },
  },
  {
    id: "nidin",
    company: { zh: "雲仲資訊股份有限公司（你訂）", en: "Nidin (Yunzhong Information)" },
    title: { zh: "後端工程師", en: "Backend Engineer" },
    start: "2024-01",
    end: "2025-06",
    note: { zh: "新竹・遠距", en: "Hsinchu, remote" },
    stage: { zh: "主動提出改善", en: "Proposing improvements" },
    points: {
      zh: [
        "導入 JMeter 壓力測試，上線前找出瓶頸，系統故障風險降低 90%。",
        "規劃部門知識管理框架，協作效率提升 50%。",
        "提案並規劃系統架構改善計畫，封裝商業邏輯，提升系統維護性。",
        "開發共用參數驗證模組，精簡程式碼並提升效能；以 n8n 建置 commit 追蹤自動化，減少上版與部署失誤。",
      ],
      en: [
        "Introduced JMeter load testing to catch bottlenecks before release, cutting outage risk by 90%.",
        "Planned the department's knowledge-management framework, improving collaboration efficiency by 50%.",
        "Proposed and planned an architecture overhaul that encapsulated business logic for easier maintenance.",
        "Built a shared parameter-validation module that slimmed the code and sped it up; automated commit tracking with n8n to cut release and deploy mistakes.",
      ],
    },
  },
  {
    id: "chengche",
    company: { zh: "程澈科技股份有限公司", en: "Chengche Technology" },
    title: { zh: "全端工程師", en: "Full-stack Engineer" },
    start: "2021-07",
    end: "2023-08",
    note: { zh: "苗栗・現場｜大學期間從實習生開始", en: "Miaoli, on-site · Started as an intern while at university" },
    stage: { zh: "把交辦的事做好", en: "Getting things done well" },
    points: {
      zh: [
        "以 Laravel、Vue.js 與 MySQL 開發網頁系統。",
        "完整經歷一個系統從需求到上線維護的生命週期。",
        "和行銷、業務溝通，把業務需求轉成可開發的規格。",
        "負責上線前測試與上線後的維護優化，並實作響應式介面。",
      ],
      en: [
        "Built web systems with Laravel, Vue.js and MySQL.",
        "Saw a system through its full lifecycle, from first requirement to maintenance.",
        "Turned requests from marketing and sales into buildable specs.",
        "Handled pre-release testing and post-launch maintenance and tuning, and built responsive interfaces.",
      ],
    },
  },
  {
    id: "nuu",
    kind: "edu",
    company: { zh: "國立聯合大學", en: "National United University" },
    title: { zh: "資訊管理學系 學士", en: "B.S., Information Management" },
    start: "2019-09",
    end: "2023-06",
    note: { zh: "系排球隊、偏鄉課輔、熱音社、班級公關", en: "Department volleyball team, rural tutoring, rock music club, class PR" },
    stage: { zh: "先問要解決誰的問題", en: "Whose problem are we solving?" },
    points: {
      zh: [
        "專題「Wall 手言合」擔任組長，獲 Pershing Techathon 銅賞。",
        "大二暑假起一邊上課、一邊在業界寫程式。",
      ],
      en: [
        "Led the capstone project Wall, which won bronze at Pershing Techathon.",
        "Worked as a developer alongside classes from the summer after my second year.",
      ],
    },
  },
];
