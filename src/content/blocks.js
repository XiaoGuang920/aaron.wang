// 案例文章的區塊產生器，articles.js 與 private/articles.js 共用。
export const h = (text) => ({ type: "h", text });
export const p = (text) => ({ type: "p", text });
export const list = (items) => ({ type: "list", items });
export const steps = (items) => ({ type: "steps", items });
export const note = (text) => ({ type: "note", text });
export const stats = (items) => ({ type: "stats", items });
export const figure = (src, caption) => ({ type: "figure", src, caption });
export const chart = (name, caption) => ({ type: "chart", name, caption });

