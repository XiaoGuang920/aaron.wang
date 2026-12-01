// 案例文章裡的架構圖與流程圖，由 ArticleChart.jsx 繪製。
// flow 圖以節點座標（中心點）與連線描述；座標單位是 viewBox。
// 節點 tone："light" 是輸出端（琥珀），"dashed" 是已放棄或延伸的做法。

const L = (zh, en) => ({ zh, en });

const diagrams = {
  // 系統架構：三種輸入（語音、肢體、觸控）如何走到電視牆
  "wall-arch": {
    kind: "flow",
    width: 720,
    height: 395,
    nodes: {
      user: { x: 46, y: 205, w: 72, label: L("使用者", "User") },
      mic: { x: 180, y: 60, label: L("麥克風", "Microphone") },
      text: { x: 320, y: 60, label: L("文字", "Text"), sub: L("語音轉文字", "speech-to-text") },
      dialogflow: { x: 460, y: 60, label: L("Dialogflow", "Dialogflow") },
      agent: { x: 625, y: 60, w: 100, label: L("agent", "agent") },
      webduino: { x: 172, y: 170, w: 96, label: L("Webduino", "Webduino") },
      wall: { x: 380, y: 170, w: 150, tone: "light", label: L("電視牆＋全息投影", "Wall + hologram") },
      intent: { x: 625, y: 170, w: 100, label: L("intent", "intent") },
      camera: { x: 180, y: 265, label: L("視訊鏡頭", "Webcam") },
      webhook: { x: 625, y: 265, w: 100, label: L("webhook", "webhook") },
      sensor: { x: 180, y: 350, label: L("紅外線感測器", "IR touch frame") },
      behavior: { x: 320, y: 350, label: L("行為", "Action"), sub: L("點擊・滑動", "tap · swipe") },
      function: { x: 460, y: 350, label: L("function", "function") },
      db: { x: 625, y: 350, w: 110, label: L("資料庫／API", "database / API") },
    },
    edges: [
      { from: "user", to: "mic", via: [[104, 205], [104, 60]] },
      { from: "user", to: "camera", via: [[104, 205], [104, 265]] },
      { from: "user", to: "sensor", via: [[104, 205], [104, 350]] },
      { from: "mic", to: "text" },
      { from: "text", to: "dialogflow" },
      { from: "dialogflow", to: "agent", both: true },
      { from: "agent", to: "intent", both: true },
      { from: "intent", to: "webhook", both: true },
      { from: "webhook", to: "db", both: true },
      { from: "dialogflow", to: "wall" },
      { from: "wall", to: "webduino", label: L("WebSocket", "WebSocket"), labelAt: [262, 162] },
      { from: "camera", to: "behavior" },
      { from: "sensor", to: "behavior" },
      { from: "behavior", to: "function" },
      { from: "function", to: "db", both: true },
      { from: "function", to: "wall" },
    ],
  },

  // 語音控制：查資料走 webhook，開關裝置走 WebSocket
  "wall-voice": {
    kind: "flow",
    width: 720,
    height: 250,
    nodes: {
      mic: { x: 62, y: 70, w: 92, label: L("麥克風", "Microphone"), sub: L("收音", "capture") },
      stt: { x: 212, y: 70, w: 150, label: L("語音轉文字", "Speech to text"), sub: L("PC：Python｜手機：C#", "PC: Python · app: C#") },
      dialogflow: { x: 375, y: 70, w: 126, label: L("Dialogflow", "Dialogflow"), sub: L("判斷意圖", "finds the intent") },
      webhook: { x: 522, y: 70, w: 118, label: L("webhook", "webhook"), sub: L("查詢資料", "queries data") },
      db: { x: 658, y: 70, w: 100, label: L("資料庫／API", "DB / API") },
      device: { x: 62, y: 190, w: 92, label: L("電燈・風扇", "Lights · fan") },
      webduino: { x: 212, y: 190, w: 150, label: L("Webduino", "Webduino"), sub: L("Node.js 送出開關訊號", "Node.js sends on/off") },
      socket: { x: 375, y: 190, w: 126, label: L("WebSocket", "WebSocket"), sub: L("開關類意圖", "switch intents") },
      wall: { x: 522, y: 190, w: 150, tone: "light", label: L("電視牆＋全息投影", "Wall + hologram"), sub: L("顯示查詢結果", "shows the answer") },
    },
    edges: [
      { from: "mic", to: "stt" },
      { from: "stt", to: "dialogflow" },
      { from: "dialogflow", to: "webhook" },
      { from: "webhook", to: "db", both: true },
      { from: "webhook", to: "wall" },
      { from: "dialogflow", to: "socket" },
      { from: "socket", to: "webduino" },
      { from: "webduino", to: "device" },
    ],
  },

  // 手勢辨識：從手寫規則改成隨機森林
  "wall-gesture": {
    kind: "flow",
    width: 720,
    height: 250,
    nodes: {
      cam: { x: 58, y: 95, w: 92, label: L("視訊鏡頭", "Webcam") },
      mp: { x: 200, y: 95, w: 150, label: L("MediaPipe", "MediaPipe"), sub: L("手部 21 個關鍵點", "21 hand landmarks") },
      seq: { x: 355, y: 95, w: 124, label: L("座標序列", "Coordinates"), sub: L("自行錄製資料", "self-recorded") },
      rf: { x: 500, y: 95, w: 124, tone: "light", label: L("隨機森林", "Random forest"), sub: L("分類手勢", "classifies") },
      tap: { x: 652, y: 40, w: 96, h: 38, label: L("點擊", "Tap") },
      up: { x: 652, y: 95, w: 96, h: 38, label: L("上滑", "Swipe up") },
      down: { x: 652, y: 150, w: 96, h: 38, label: L("下滑", "Swipe down") },
      rule: { x: 355, y: 208, w: 230, tone: "dashed", label: L("初版：手寫座標規則", "First try: hand-written rules"), sub: L("畫圈等複雜動作認不出來", "missed circles and other moves") },
    },
    edges: [
      { from: "cam", to: "mp" },
      { from: "mp", to: "seq" },
      { from: "seq", to: "rf" },
      { from: "rf", to: "tap" },
      { from: "rf", to: "up" },
      { from: "rf", to: "down" },
      { from: "mp", to: "rule", via: [[200, 208]], dashed: true },
    ],
  },

  // 行動裝置 AR
  "wall-ar": {
    kind: "flow",
    width: 720,
    height: 205,
    nodes: {
      marker: { x: 60, y: 75, w: 100, label: L("特殊圖標", "Marker"), sub: L("貼在場所內", "on site") },
      phone: { x: 198, y: 75, w: 120, label: L("手機 App", "Phone app"), sub: L("Unity・鏡頭掃描", "Unity · camera") },
      vuforia: { x: 352, y: 75, w: 132, label: L("Vuforia", "Vuforia"), sub: L("辨識圖標", "tracks the marker") },
      robot: { x: 512, y: 75, w: 132, tone: "light", label: L("3D 機器人", "3D robot"), sub: L("Maya 建模、綁骨", "rigged in Maya") },
      api: { x: 660, y: 75, w: 92, label: L("API", "API"), sub: L("對話內容", "dialogue") },
      headset: { x: 352, y: 165, w: 250, tone: "dashed", label: L("頭戴版：手機＋頭戴裝置", "Headset: phone + head mount"), sub: L("雙眼視角", "stereo view") },
    },
    edges: [
      { from: "phone", to: "marker" },
      { from: "phone", to: "vuforia" },
      { from: "vuforia", to: "robot" },
      { from: "robot", to: "api", both: true },
      { from: "vuforia", to: "headset", dashed: true },
    ],
  },

  // 後台：管理的資料經由 API 給電視牆與手機
  "wall-admin": {
    kind: "flow",
    width: 720,
    height: 240,
    nodes: {
      login: { x: 52, y: 120, w: 84, label: L("登入", "Sign in") },
      dash: { x: 196, y: 120, w: 150, label: L("主控台", "Dashboard"), sub: L("人員・公告・相簿・相片數", "record counts") },
      ann: { x: 368, y: 60, w: 140, label: L("公告管理", "Announcements"), sub: L("依分類增刪修查", "CRUD by category") },
      alb: { x: 368, y: 180, w: 140, label: L("相簿管理", "Albums"), sub: L("相簿與相片增刪修查", "albums and photos") },
      api: { x: 524, y: 120, w: 118, label: L("Laravel API", "Laravel API") },
      wall: { x: 658, y: 60, w: 100, tone: "light", label: L("電視牆", "Wall") },
      app: { x: 658, y: 180, w: 100, label: L("手機 App", "Phone app") },
    },
    edges: [
      { from: "login", to: "dash" },
      { from: "dash", to: "ann" },
      { from: "dash", to: "alb" },
      { from: "ann", to: "api" },
      { from: "alb", to: "api" },
      { from: "api", to: "wall" },
      { from: "api", to: "app" },
    ],
  },

  // 電視牆的四大頁面（線框示意）
  "wall-screens": {
    kind: "screens",
    width: 720,
    height: 420,
    panels: {
      home: { title: L("主頁", "Home"), note: L("時間・天氣・穿搭建議・教學影片", "time · weather · outfit tips · video") },
      album: { title: L("相簿", "Albums"), note: L("左右滑動切換相片與相簿", "swipe through photos and albums") },
      events: { title: L("活動", "Events"), note: L("分類公告＋行事曆與列表", "categories + calendar and list") },
      people: { title: L("人員", "People"), note: L("辦公室與聯絡方式", "offices and how to reach them") },
    },
  },

  // 全息投影：Pepper's ghost
  "wall-hologram": {
    kind: "hologram",
    width: 720,
    height: 280,
    labels: {
      screen: L("螢幕（畫面朝下）", "Screen, facing down"),
      glass: L("45° 透明板", "45° clear panel"),
      ghost: L("看到的虛像", "What you see"),
      viewer: L("觀眾", "Viewer"),
      talk: L("對著麥克風說話，機器人回應", "Talk to it; the robot answers"),
    },
  },
  // ---- 奧客終結者 ----

  // 系統架構：網頁、爬蟲與 ChatGPT 都架在 VirtualBox 裡的 Ubuntu
  "review-arch": {
    kind: "flow",
    width: 720,
    height: 300,
    groups: [{ x: 148, y: 20, w: 360, h: 262, label: L("Ubuntu（VirtualBox 虛擬機）", "Ubuntu in VirtualBox") }],
    nodes: {
      user: { x: 62, y: 140, w: 96, label: L("使用者", "User"), sub: L("瀏覽器", "browser") },
      server: { x: 240, y: 140, w: 144, label: L("網頁 Server", "Web server"), sub: L("Laravel・Google 地圖", "Laravel + Maps") },
      python: { x: 420, y: 80, w: 140, label: L("Python API", "Python API"), sub: L("Flask", "Flask") },
      db: { x: 420, y: 215, w: 120, label: L("資料庫", "Database"), sub: L("MySQL", "MySQL") },
      chatgpt: { x: 620, y: 80, w: 130, tone: "light", label: L("ChatGPT API", "ChatGPT API"), sub: L("產生回覆", "drafts replies") },
      google: { x: 620, y: 200, w: 160, label: L("Google 地圖頁面", "Google Maps pages"), sub: L("Selenium 爬取評論", "scraped with Selenium") },
    },
    edges: [
      { from: "user", to: "server", both: true },
      { from: "server", to: "python", both: true },
      { from: "server", to: "db", both: true },
      { from: "python", to: "chatgpt", both: true },
      { from: "python", to: "google", both: true },
    ],
  },

  // 註冊時綁定店家：爬蟲找到店家後，用地圖讓使用者確認
  "review-bind": {
    kind: "flow",
    width: 720,
    height: 245,
    nodes: {
      form: { x: 82, y: 60, w: 150, label: L("填寫店家資料", "Business details"), sub: L("名稱・關鍵字・類別", "name · keyword · type") },
      bind: { x: 225, y: 60, w: 110, label: L("按下綁定", "Press Link") },
      curl: { x: 390, y: 60, w: 130, label: L("Laravel cURL", "Laravel cURL"), sub: L("呼叫 Python Server", "calls Python") },
      crawl: { x: 575, y: 60, w: 160, label: L("動態爬蟲", "Live crawl"), sub: L("取得店家資訊", "finds the business") },
      map: { x: 575, y: 185, w: 160, label: L("Google 地圖定位", "Map moves to it"), sub: L("前端顯示結果", "shown on the page") },
      confirm: { x: 390, y: 185, w: 130, label: L("使用者確認", "User checks") },
      register: { x: 225, y: 185, w: 110, tone: "light", label: L("註冊", "Register"), sub: L("彈窗再確認", "confirm dialog") },
    },
    edges: [
      { from: "form", to: "bind" },
      { from: "bind", to: "curl" },
      { from: "curl", to: "crawl" },
      { from: "crawl", to: "map" },
      { from: "map", to: "confirm" },
      { from: "confirm", to: "register" },
      { from: "confirm", to: "bind", via: [[390, 128], [225, 128]], dashed: true, label: L("不對就重新綁定", "wrong place: try again"), labelAt: [308, 118] },
    ],
  },

  // 產生回覆：評論和店家選的風格一起交給 ChatGPT
  "review-reply": {
    kind: "flow",
    width: 720,
    height: 255,
    nodes: {
      list: { x: 65, y: 70, w: 110, label: L("評論列表", "Review list"), sub: L("點擊回覆", "press Reply") },
      laravel: { x: 215, y: 70, w: 120, label: L("Laravel", "Laravel"), sub: L("評論回覆頁", "reply page") },
      flask: { x: 400, y: 70, w: 130, label: L("Flask API", "Flask API"), sub: L("評論＋風格", "review + style") },
      gpt: { x: 610, y: 70, w: 130, label: L("ChatGPT API", "ChatGPT API") },
      out: { x: 65, y: 190, w: 110, tone: "light", label: L("回覆草稿", "Draft reply"), sub: L("顯示在頁面", "on the page") },
      db: { x: 215, y: 190, w: 120, label: L("MySQL", "MySQL"), sub: L("存下回覆", "saves it") },
      style: { x: 480, y: 190, w: 300, label: L("回覆風格（使用者資訊頁設定）", "Reply style, set on the profile"), sub: L("友善・悲觀・尖酸刻薄・正直・堅定", "friendly · gloomy · snarky · upright · firm") },
    },
    edges: [
      { from: "list", to: "laravel" },
      { from: "laravel", to: "flask", both: true },
      { from: "flask", to: "gpt", both: true },
      { from: "style", to: "flask" },
      { from: "laravel", to: "out" },
      { from: "laravel", to: "db" },
    ],
  },

  // Linux 伺服器建置
  "review-server": {
    kind: "flow",
    width: 720,
    height: 262,
    groups: [
      { x: 8, y: 12, w: 704, h: 240, label: L("Windows 主機", "Windows host") },
      { x: 196, y: 44, w: 506, h: 198, label: L("VirtualBox 虛擬機：Ubuntu", "VirtualBox VM: Ubuntu") },
    ],
    nodes: {
      ide: { x: 100, y: 100, w: 140, label: L("IDE", "IDE"), sub: L("遠端開發", "remote editing") },
      browser: { x: 100, y: 195, w: 140, label: L("瀏覽器", "Browser"), sub: L("測試與展示", "testing and demos") },
      ssh: { x: 300, y: 100, w: 120, label: L("SSH", "SSH") },
      apache: { x: 300, y: 195, w: 120, label: L("Apache＋PHP", "Apache + PHP") },
      laravel: { x: 465, y: 148, w: 130, label: L("Laravel", "Laravel"), sub: L("Composer 安裝", "via Composer") },
      mysql: { x: 630, y: 100, w: 120, label: L("MySQL", "MySQL"), sub: L("phpMyAdmin", "phpMyAdmin") },
      flask: { x: 630, y: 195, w: 120, label: L("Python Flask", "Python Flask"), sub: L("爬蟲・ChatGPT", "crawl · ChatGPT") },
    },
    edges: [
      { from: "ide", to: "ssh" },
      { from: "browser", to: "apache" },
      { from: "ssh", to: "laravel", dashed: true },
      { from: "apache", to: "laravel" },
      { from: "laravel", to: "mysql", both: true },
      { from: "laravel", to: "flask", both: true },
    ],
  },

  // 奧客終結者的四個主要頁面（線框示意）
  "review-screens": {
    kind: "screens",
    width: 720,
    height: 420,
    panels: {
      bind: { title: L("註冊", "Sign up"), note: L("地圖確認要綁定的店家", "map confirms the business") },
      dashboard: { title: L("主頁", "Home"), note: L("評論統計＋評論列表", "review stats + list") },
      reply: { title: L("評論回覆", "Reply"), note: L("評論內容與產生的回覆", "the review and the draft") },
      profile: { title: L("使用者資訊", "Profile"), note: L("店家資訊與回覆風格", "business info and reply style") },
    },
  },

  // ---- 哈基咪 ----

  // 部署架構（概念層級，不寫主機與驗證細節）
  "hajimi-arch": {
    kind: "flow",
    width: 720,
    height: 330,
    groups: [{ x: 338, y: 92, w: 372, h: 138, label: L("後端主機（Docker Compose）", "Backend host (Docker Compose)") }],
    nodes: {
      phone: { x: 76, y: 165, w: 124, tone: "light", label: L("手機 PWA", "Phone PWA"), sub: L("Service Worker", "service worker") },
      worker: { x: 246, y: 165, w: 140, label: L("Cloudflare Worker", "Cloudflare Worker"), sub: L("靜態檔＋API 代理", "files + API proxy") },
      caddy: { x: 416, y: 165, w: 110, label: L("Caddy", "Caddy"), sub: L("HTTPS", "HTTPS") },
      api: { x: 598, y: 165, w: 180, label: L("ASP.NET Core API", "ASP.NET Core API"), sub: L("含 Hangfire 排程", "with Hangfire jobs") },
      google: { x: 416, y: 45, w: 140, label: L("Google OAuth", "Google OAuth"), sub: L("第三方登入", "sign-in") },
      db: { x: 645, y: 285, w: 130, label: L("PostgreSQL", "PostgreSQL") },
      push: { x: 330, y: 285, w: 180, label: L("Web Push 服務", "Web Push services"), sub: L("瀏覽器廠商提供", "run by browser vendors") },
    },
    edges: [
      { from: "phone", to: "worker", both: true },
      { from: "worker", to: "caddy", both: true },
      { from: "caddy", to: "api", both: true },
      { from: "api", to: "google", both: true, via: [[598, 45]] },
      { from: "api", to: "db", both: true },
      { from: "api", to: "push", via: [[540, 285]] },
      { from: "push", to: "phone", via: [[76, 285]] },
    ],
  },

  // 資料流程：六個處理程序與六個資料儲存（Level 1 的簡化版）
  "hajimi-dfd": {
    kind: "flow",
    width: 720,
    height: 440,
    nodes: {
      p1: { x: 110, y: 40, w: 180, label: L("1.0 帳號與毛孩", "1.0 Account and pets") },
      p2: { x: 110, y: 185, w: 180, label: L("2.0 記錄餵食", "2.0 Log feeding") },
      p4: { x: 110, y: 330, w: 180, label: L("4.0 健康與照護", "4.0 Health and care") },
      d1: { x: 360, y: 40, w: 160, h: 38, tone: "dashed", label: L("D1 帳號與毛孩", "D1 Accounts, pets") },
      d2: { x: 360, y: 125, w: 160, h: 38, tone: "dashed", label: L("D2 食物資料庫", "D2 Foods") },
      d3: { x: 360, y: 205, w: 160, h: 38, tone: "dashed", label: L("D3 餵食紀錄", "D3 Meals") },
      d4: { x: 360, y: 285, w: 160, h: 38, tone: "dashed", label: L("D4 健康紀錄", "D4 Health records") },
      d5: { x: 360, y: 365, w: 160, h: 38, tone: "dashed", label: L("D5 照護待辦", "D5 Care tasks") },
      d6: { x: 610, y: 420, w: 180, h: 34, tone: "dashed", label: L("D6 通知與偏好", "D6 Notifications") },
      p3: { x: 610, y: 85, w: 180, tone: "light", label: L("3.0 分析營養", "3.0 Analyse nutrition") },
      p6: { x: 610, y: 240, w: 180, tone: "light", label: L("6.0 產生獸醫報告", "6.0 Vet report") },
      p5: { x: 610, y: 340, w: 180, tone: "light", label: L("5.0 發送提醒", "5.0 Send reminders") },
    },
    edges: [
      { from: "p1", to: "d1" },
      { from: "p2", to: "d2", both: true },
      { from: "p2", to: "d3" },
      { from: "p4", to: "d4" },
      { from: "p4", to: "d5" },
      { from: "p4", to: "d1", via: [[238, 290], [238, 82]], dashed: true, label: L("回寫最新體重", "newest weight"), labelAt: [185, 115] },
      { from: "d1", to: "p3" },
      { from: "d2", to: "p3" },
      { from: "d3", to: "p3" },
      { from: "d3", to: "p6" },
      { from: "d4", to: "p6" },
      { from: "d5", to: "p5" },
      { from: "p5", to: "d6", both: true },
    ],
  },

  // 主要資料表的關聯，箭頭指向「多」的一方
  "hajimi-erd": {
    kind: "flow",
    width: 720,
    height: 340,
    nodes: {
      auth: { x: 115, y: 70, w: 190, label: L("登入相關", "Sign-in tables"), sub: L("身分・密碼・工作階段", "identity · session") },
      users: { x: 115, y: 170, w: 130, tone: "light", label: L("users", "users"), sub: L("帳號", "accounts") },
      notify: { x: 115, y: 270, w: 190, label: L("通知相關", "Notification tables"), sub: L("通知・偏好・推播訂閱", "inbox · push devices") },
      foods: { x: 370, y: 70, w: 180, label: L("foods", "foods"), sub: L("內建目錄＋自訂食物", "catalogue + own") },
      pets: { x: 370, y: 220, w: 180, label: L("pets", "pets"), sub: L("毛孩與營養目標", "pets and targets") },
      feedings: { x: 615, y: 70, w: 170, label: L("feedings", "feedings"), sub: L("克數或罐數", "grams or portion") },
      tasks: { x: 615, y: 180, w: 170, label: L("care_tasks", "care_tasks"), sub: L("重複與提醒", "repeats, reminders") },
      health: { x: 615, y: 290, w: 170, label: L("health_records", "health_records"), sub: L("體重・疫苗・回診", "weight, vaccines") },
    },
    edges: [
      { from: "users", to: "auth" },
      { from: "users", to: "notify" },
      { from: "users", to: "foods" },
      { from: "users", to: "pets" },
      { from: "foods", to: "feedings" },
      { from: "pets", to: "feedings" },
      { from: "pets", to: "tasks" },
      { from: "pets", to: "health" },
    ],
  },

  // 後端分層
  "hajimi-layers": {
    kind: "flow",
    width: 720,
    height: 250,
    nodes: {
      mw: { x: 80, y: 65, w: 130, label: L("Middleware", "Middleware"), sub: L("關聯 ID・錯誤", "IDs, errors") },
      ctrl: { x: 250, y: 65, w: 130, label: L("Controller", "Controller"), sub: L("只處理 HTTP", "HTTP only") },
      svc: { x: 430, y: 65, w: 150, tone: "light", label: L("Service", "Service"), sub: L("商業規則", "business rules") },
      iface: { x: 625, y: 65, w: 160, tone: "dashed", label: L("Repository 介面", "Repository interface"), sub: L("在 Application 層", "in Application") },
      job: { x: 250, y: 190, w: 130, label: L("Hangfire 排程", "Hangfire job"), sub: L("只呼叫 Service", "calls a service") },
      db: { x: 430, y: 190, w: 150, label: L("PostgreSQL", "PostgreSQL") },
      repo: { x: 625, y: 190, w: 160, label: L("Dapper 實作", "Dapper repository"), sub: L("手寫 SQL", "hand-written SQL") },
    },
    edges: [
      { from: "mw", to: "ctrl" },
      { from: "ctrl", to: "svc" },
      { from: "job", to: "svc" },
      { from: "svc", to: "iface" },
      { from: "repo", to: "iface", dashed: true, label: L("實作", "implements"), labelAt: [662, 132] },
      { from: "repo", to: "db", both: true },
    ],
  },

  // 記一餐：存好才關表單，再重抓那一天的摘要
  "hajimi-meal": {
    kind: "flow",
    width: 720,
    height: 250,
    nodes: {
      form: { x: 80, y: 65, w: 130, label: L("餵食表單", "Meal form"), sub: L("克數或罐數", "grams or cans") },
      check: { x: 260, y: 65, w: 140, label: L("後端驗證", "API validates") },
      convert: { x: 440, y: 65, w: 140, label: L("儲存餐點", "Save the meal"), sub: L("回傳算好的熱量", "returns calories") },
      close: { x: 625, y: 65, w: 150, label: L("關閉表單", "Form closes") },
      error: { x: 260, y: 190, w: 180, tone: "dashed", label: L("保留輸入", "Input is kept"), sub: L("欄位下顯示錯誤", "errors under fields") },
      summary: { x: 440, y: 190, w: 140, tone: "light", label: L("更新營養進度", "Progress updates") },
      refetch: { x: 625, y: 190, w: 150, label: L("重抓當日摘要", "Refetch that day") },
    },
    edges: [
      { from: "form", to: "check" },
      { from: "check", to: "convert", label: L("通過", "valid"), labelAt: [350, 56] },
      { from: "convert", to: "close" },
      { from: "close", to: "refetch" },
      { from: "refetch", to: "summary" },
      { from: "check", to: "error", dashed: true, label: L("有誤", "invalid"), labelAt: [290, 132] },
      { from: "error", to: "form", via: [[80, 190]], dashed: true },
    ],
  },

  // 提醒：先存通知再推播
  "hajimi-reminder": {
    kind: "flow",
    width: 720,
    height: 250,
    nodes: {
      save: { x: 85, y: 65, w: 140, label: L("儲存待辦", "Save a task"), sub: L("算出 UTC 提醒時間", "UTC reminder time") },
      job: { x: 265, y: 65, w: 140, label: L("每分鐘排程", "Job each minute"), sub: L("找出到期提醒", "finds due tasks") },
      inbox: { x: 445, y: 65, w: 140, tone: "light", label: L("存進通知中心", "Save to inbox"), sub: L("範本＋參數", "template + values") },
      mark: { x: 630, y: 65, w: 150, label: L("標記為已處理", "Mark as handled") },
      rules: { x: 630, y: 190, w: 150, label: L("檢查偏好", "Check settings"), sub: L("類別・勿擾時段", "type · quiet hours") },
      push: { x: 445, y: 190, w: 140, label: L("送出 Web Push", "Send Web Push") },
      sw: { x: 265, y: 190, w: 140, label: L("Service Worker", "Service worker"), sub: L("顯示系統通知", "shows it") },
      open: { x: 85, y: 190, w: 140, label: L("點開通知", "Tap to open"), sub: L("切到對應毛孩", "switches pet") },
    },
    edges: [
      { from: "save", to: "job" },
      { from: "job", to: "inbox" },
      { from: "inbox", to: "mark" },
      { from: "mark", to: "rules" },
      { from: "rules", to: "push" },
      { from: "push", to: "sw" },
      { from: "sw", to: "open" },
    ],
  },

  // 權杖過期時換新一次、重試一次
  "hajimi-auth": {
    kind: "flow",
    width: 720,
    height: 250,
    nodes: {
      login: { x: 85, y: 65, w: 140, label: L("登入", "Sign in"), sub: L("Email 或 Google", "email or Google") },
      token: { x: 270, y: 65, w: 150, tone: "light", label: L("短效權杖", "Short-lived token"), sub: L("只放在記憶體", "in memory only") },
      call: { x: 450, y: 65, w: 130, label: L("呼叫 API", "Call the API") },
      ok: { x: 635, y: 65, w: 130, label: L("成功", "Success") },
      cookie: { x: 85, y: 190, w: 140, label: L("http-only cookie", "http-only cookie"), sub: L("工作階段", "session") },
      refresh: { x: 450, y: 190, w: 150, label: L("換新一次", "Refresh once"), sub: L("同時失敗的共用", "shared by requests") },
      out: { x: 656, y: 190, w: 104, tone: "dashed", label: L("登出", "Sign out") },
    },
    edges: [
      { from: "login", to: "token" },
      { from: "login", to: "cookie" },
      { from: "token", to: "call" },
      { from: "call", to: "ok" },
      { from: "call", to: "refresh", label: L("過期", "expired"), labelAt: [482, 132] },
      { from: "cookie", to: "refresh" },
      { from: "refresh", to: "token", via: [[400, 128], [270, 128]], label: L("換新後重試", "then retry"), labelAt: [335, 120] },
      { from: "refresh", to: "out", dashed: true, label: L("被拒", "refused"), labelAt: [564, 180] },
    ],
  },

  // 完整版 AWS 設計（尚未建置）
  "hajimi-aws": {
    kind: "flow",
    width: 720,
    height: 370,
    groups: [{ x: 150, y: 12, w: 562, h: 346, label: L("AWS（設計，尚未建置）", "AWS (designed, not built)") }],
    nodes: {
      user: { x: 68, y: 120, w: 110, label: L("手機 PWA", "Phone PWA") },
      cdn: { x: 235, y: 120, w: 140, label: L("CloudFront＋WAF", "CloudFront + WAF") },
      web: { x: 235, y: 225, w: 140, label: L("S3", "S3"), sub: L("前端靜態檔", "static files") },
      gw: { x: 420, y: 120, w: 130, label: L("API Gateway", "API Gateway") },
      eb: { x: 610, y: 120, w: 160, tone: "light", label: L("Elastic Beanstalk", "Elastic Beanstalk"), sub: L("後端・跨可用區", "API · multi-AZ") },
      iot: { x: 420, y: 50, w: 130, h: 40, tone: "dashed", label: L("IoT Core", "IoT Core") },
      device: { x: 68, y: 50, w: 110, h: 40, tone: "dashed", label: L("智慧裝置", "Smart devices") },
      pdf: { x: 420, y: 225, w: 130, label: L("S3", "S3"), sub: L("報告 PDF", "report PDFs") },
      rds: { x: 610, y: 225, w: 160, label: L("RDS PostgreSQL", "RDS PostgreSQL"), sub: L("Multi-AZ・備份", "multi-AZ · backups") },
      sched: { x: 610, y: 318, w: 160, label: L("EventBridge", "EventBridge"), sub: L("排程提醒", "schedules") },
      queue: { x: 420, y: 318, w: 130, label: L("SQS＋Lambda", "SQS + Lambda"), sub: L("推播佇列", "push queue") },
      push: { x: 68, y: 318, w: 120, label: L("Web Push", "Web Push") },
    },
    edges: [
      { from: "user", to: "cdn", both: true },
      { from: "cdn", to: "web" },
      { from: "cdn", to: "gw", both: true },
      { from: "gw", to: "eb", both: true },
      { from: "device", to: "iot", dashed: true },
      { from: "iot", to: "eb", via: [[610, 50]], dashed: true },
      { from: "eb", to: "pdf" },
      { from: "eb", to: "rds", both: true },
      { from: "eb", to: "sched", via: [[702, 120], [702, 318]] },
      { from: "sched", to: "queue" },
      { from: "queue", to: "rds" },
      { from: "queue", to: "push" },
      { from: "push", to: "user" },
    ],
  },

  // 要徑：琥珀框是浮時為 0 的作業，工期單位是小時
  "hajimi-cpm": {
    kind: "flow",
    width: 720,
    height: 295,
    nodes: {
      pm: { x: 68, y: 55, w: 120, tone: "light", label: L("專案管理", "Management"), sub: L("2 小時", "2 h") },
      ad: { x: 208, y: 55, w: 120, tone: "light", label: L("分析與設計", "Analysis"), sub: L("3 小時", "3 h") },
      be: { x: 350, y: 55, w: 120, tone: "light", label: L("後端服務", "Back end"), sub: L("6 小時", "6 h") },
      fe: { x: 350, y: 150, w: 126, label: L("前端基礎", "Front-end base"), sub: L("3 小時・浮時 3", "3 h, slack 3") },
      m2: { x: 494, y: 55, w: 110, label: L("前後端就緒", "Both ready"), sub: L("里程碑", "milestone") },
      nt: { x: 494, y: 150, w: 126, label: L("通知與 PWA", "Alerts, PWA"), sub: L("3 小時・浮時 7", "3 h, slack 7") },
      ap: { x: 642, y: 55, w: 134, tone: "light", label: L("帳號與毛孩", "Accounts, pets"), sub: L("3 小時", "3 h") },
      fn: { x: 642, y: 150, w: 134, tone: "light", label: L("飲食與營養", "Nutrition"), sub: L("4 小時", "4 h") },
      hc: { x: 642, y: 245, w: 134, tone: "light", label: L("健康與照護", "Health, care"), sub: L("3 小時", "3 h") },
      td: { x: 494, y: 245, w: 126, tone: "light", label: L("測試與部署", "Test, deploy"), sub: L("3 小時", "3 h") },
    },
    edges: [
      { from: "pm", to: "ad" },
      { from: "ad", to: "be" },
      { from: "ad", to: "fe", via: [[208, 150]] },
      { from: "be", to: "m2" },
      { from: "fe", to: "m2" },
      { from: "m2", to: "ap" },
      { from: "m2", to: "nt" },
      { from: "ap", to: "fn" },
      { from: "fn", to: "hc" },
      { from: "hc", to: "td" },
      { from: "nt", to: "td" },
    ],
  },

  // 規矩在哪裡被檢查
  "hajimi-guard": {
    kind: "flow",
    width: 720,
    height: 250,
    nodes: {
      spec: { x: 85, y: 65, w: 140, tone: "light", label: L("我：需求與決策", "Me: decisions") },
      agent: { x: 265, y: 65, w: 140, label: L("Claude Code", "Claude Code"), sub: L("讀 CLAUDE.md 再寫", "reads CLAUDE.md") },
      hook: { x: 445, y: 65, w: 140, label: L("存檔當下", "On save"), sub: L("格式化＋lint", "format + lint") },
      commit: { x: 630, y: 65, w: 150, label: L("commit 前", "Before commit"), sub: L("型別・lint・測試", "types, lint, tests") },
      ci: { x: 630, y: 190, w: 150, label: L("GitHub Actions", "GitHub Actions"), sub: L("乾淨環境再跑一次", "same checks again") },
      accept: { x: 355, y: 190, w: 210, tone: "light", label: L("我：實際操作與審查", "Me: use it and review it") },
    },
    edges: [
      { from: "spec", to: "agent" },
      { from: "agent", to: "hook" },
      { from: "hook", to: "commit" },
      { from: "commit", to: "ci" },
      { from: "ci", to: "accept" },
      { from: "accept", to: "spec", via: [[85, 190]], dashed: true, label: L("不滿意就重來", "not right? start over"), labelAt: [165, 180] },
    ],
  },

  // 後端發佈：失敗就切回上一版，資料庫不回退
  "hajimi-release": {
    kind: "flow",
    width: 720,
    height: 250,
    nodes: {
      build: { x: 85, y: 65, w: 140, label: L("本機建置映像", "Build images"), sub: L("API＋migration", "API + migration") },
      ship: { x: 265, y: 65, w: 140, label: L("傳到主機", "Ship to host") },
      migrate: { x: 445, y: 65, w: 140, label: L("套用 migration", "Run migration"), sub: L("先增後刪", "add first") },
      swap: { x: 630, y: 65, w: 150, label: L("切換 API 版本", "Switch the API") },
      ready: { x: 630, y: 190, w: 150, label: L("健康檢查", "Readiness check") },
      done: { x: 425, y: 190, w: 140, tone: "light", label: L("發佈完成", "Released"), sub: L("保留最近三版", "keeps last three") },
      back: { x: 175, y: 190, w: 200, tone: "dashed", label: L("切回上一版 API", "Back to the last API"), sub: L("資料庫維持新版", "database stays new") },
    },
    edges: [
      { from: "build", to: "ship" },
      { from: "ship", to: "migrate" },
      { from: "migrate", to: "swap" },
      { from: "swap", to: "ready" },
      { from: "ready", to: "done", label: L("通過", "ready"), labelAt: [525, 181] },
      { from: "ready", to: "back", via: [[630, 238], [175, 238]], dashed: true, label: L("失敗", "failed"), labelAt: [525, 232] },
    ],
  },
};

export const findDiagram = (name) => diagrams[name];

export default diagrams;
