import { useLayoutEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";

import SiteNav from "./SiteNav";
import Footer from "./Footer";
import { useLanguage } from "../i18n/LanguageProvider";

// 換頁時直接跳到頁頂或指定區塊（不要從舊位置一路捲過去）；
// 同一頁裡點錨點才平滑捲動。在 layout effect 裡做，畫面第一次畫出來就已經在正確位置。
function useScrollOnNavigate() {
  const { pathname, hash } = useLocation();
  const previous = useRef(null);

  useLayoutEffect(() => {
    const samePage = previous.current === pathname;
    previous.current = pathname;
    // JS 指定 smooth 會蓋過 CSS 的 scroll-behavior，reduced-motion 要在這裡另外擋
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = samePage && !reduce ? "smooth" : "instant";

    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        target.scrollIntoView({ block: "start", behavior });
        return;
      }
    }
    if (!samePage) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash]);
}

function Layout() {
  const { ui } = useLanguage();
  useScrollOnNavigate();

  return (
    <>
      <a className="skip-link" href="#main">
        {ui("skip")}
      </a>
      <SiteNav />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

export default Layout;
