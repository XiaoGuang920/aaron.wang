// 作品的卡片資料與案例頁的側欄資訊；文章內文在 articles.js。
// 友達的作品放在 private/work.js：該資料夾不進 git，線上版本（GitHub Actions build）不會包含它，
// 取得公司同意後再搬回這裡。glob 在檔案不存在時回傳空物件，所以兩種情況都能 build。
// diagram 對應 WorkDiagram.jsx 的示意圖種類；links 的 label 若是 ui key（如 work.external）會翻譯。
const privateWork = Object.values(import.meta.glob("./private/work.js", { eager: true }))[0];

const publicWork = [
  {
    slug: "hajimi",
    featured: true,
    year: "2026",
    org: { zh: "個人作品", en: "Side project" },
    diagram: "stream",
    tags: ["Vue 3", ".NET 10", "PostgreSQL", "PWA"],
    title: { zh: "哈基咪：毛孩營養照護系統", en: "Hajimi: nutrition and care for cats and dogs" },
    summary: {
      zh: "記下毛孩的每一餐，自動算出營養攝取，並提醒疫苗與回診。從需求分析做到上線，由 Claude Code 依我的設計開發。",
      en: "Logs each meal, works out a pet's nutrition and sends care reminders. Taken from requirements to deployment, with Claude Code building to my design.",
    },
    role: {
      zh: "需求分析、系統設計與驗收（程式由 Claude Code 開發）",
      en: "Requirements, system design and acceptance (code written with Claude Code)",
    },
  },
  {
    slug: "wall",
    featured: true,
    year: "2022",
    org: { zh: "大學專題", en: "University capstone" },
    diagram: "gesture",
    image: "tv-wall.png",
    tags: ["MediaPipe", "Random Forest", "AR"],
    title: { zh: "Wall 手言合：多樣互動式展示牆", en: "Wall: a multi-modal interactive display wall" },
    summary: {
      zh: "結合觸控、肢體與語音控制的互動電視牆。寫死的規則辨識不了手勢，改用自己錄的資料訓練隨機森林。獲 Pershing Techathon 銅賞。",
      en: "A display wall driven by touch, gesture and voice. Hand-written rules couldn't recognise gestures, so I trained a random forest on recorded data. Bronze at Pershing Techathon.",
    },
    role: { zh: "組長", en: "Team lead" },
    links: [
      { label: "GitHub", href: "https://github.com/XiaoGuang920/tv_wall" },
      { label: "work.external", href: "https://drive.google.com/file/d/1s2_gw4ORuxToRqn0mbfSKTHORa_0K3TB/view?usp=drive_link" },
      { label: "work.demo.front", href: "https://drive.google.com/file/d/1nS0Q91YYghqjg1ze6j1U4SksMBcYqU7F/view?usp=sharing" },
      { label: "work.demo.back", href: "https://drive.google.com/file/d/1hAJissFGSVJ01152kWpmU-ooP41U1I9q/view?usp=sharing" },
    ],
  },
  {
    slug: "review-assistant",
    featured: false,
    year: "2022",
    org: { zh: "個人作品", en: "Side project" },
    diagram: "pipeline",
    image: "ai-map-comment.png",
    tags: ["ChatGPT API", "Crawler", "LLM"],
    title: { zh: "奧客終結者：評論輔助回覆系統", en: "Review-reply assistant for local businesses" },
    summary: {
      zh: "定期抓取 Google 地圖上的店家評論，用 ChatGPT 依店家設定的角色與語氣產生回覆。這是我接觸大型語言模型應用的起點。",
      en: "Crawls Google Maps reviews on a schedule and drafts replies with ChatGPT in each business's chosen persona and tone. My first LLM application.",
    },
    role: { zh: "獨立設計與開發", en: "Solo designer and developer" },
    links: [
      { label: "GitHub", href: "https://github.com/XiaoGuang920/ai_customer_service" },
      { label: "work.external", href: "https://drive.google.com/file/d/1rdMrIsHfYkTslEikCchVDGVnb89di-M7/view?usp=drive_link" },
      { label: "work.demo", href: "https://drive.google.com/file/d/1vS54j4HZDvHOeFuRiyevnXDLqg-qpkFf/view?usp=sharing" },
    ],
  },
];

export const work = [...(privateWork?.work ?? []), ...publicWork];

// 公司作品是否在這次 build 裡（首頁的說明文字會跟著換）
export const hasCompanyWork = Boolean(privateWork?.work?.length);

// 精選作品不到三件時，把所有作品都放上首頁
const featured = work.filter((item) => item.featured);
export const featuredWork = featured.length >= 3 ? featured : work;

export const findWork = (slug) => work.find((item) => item.slug === slug);
