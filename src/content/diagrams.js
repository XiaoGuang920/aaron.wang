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
};

export const findDiagram = (name) => diagrams[name];

export default diagrams;
