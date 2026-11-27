// 案例頁是獨立 chunk。首頁閒置時先在背景載好，滑到作品連結時也會再要一次（已載入就是同一個 promise），
// 點進去時就不會出現空白的載入畫面。
let workPage;
export const loadWorkPage = () => {
  workPage ??= import("../templates/WorkPage");
  return workPage;
};

export const preloadWhenIdle = () => {
  const run = () => loadWorkPage().catch(() => {
    workPage = undefined; // 網路失敗時下次再試
  });
  if ("requestIdleCallback" in window) window.requestIdleCallback(run, { timeout: 3000 });
  else window.setTimeout(run, 1500);
};
