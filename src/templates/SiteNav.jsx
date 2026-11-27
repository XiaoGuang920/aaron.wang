import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faXmark } from "@fortawesome/free-solid-svg-icons";

import LogoMark from "./LogoMark";
import ThemeIcon from "./ThemeIcon";
import { useLanguage } from "../i18n/LanguageProvider";
import useTheme from "../theme/useTheme";
import { profile } from "../content/profile";

import "../styles/SiteNav.css";

const SECTIONS = [
  { hash: "#work", key: "nav.work" },
  { hash: "#experience", key: "nav.experience" },
  { hash: "#talks", key: "nav.writing" },
  { hash: "#contact", key: "nav.contact" },
];

function SiteNav() {
  const { lang, setLang, ui } = useLanguage();
  const { theme, cycleTheme } = useTheme();
  const { pathname, hash } = useLocation();
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const headerRef = useRef(null);

  // 換頁或點錨點後收起選單
  useEffect(() => {
    setOpen(false);
  }, [pathname, hash]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      // 選單收起後焦點若留在隱藏的連結上會消失，送回選單按鈕
      menuButtonRef.current?.focus();
    };
    // 點選單以外的地方也收起
    const onPointerDown = (event) => {
      if (!headerRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <header ref={headerRef} className={`site-nav ${open ? "is-open" : ""}`}>
      <div className="page site-nav-inner">
        <Link viewTransition to="/" className="site-brand" aria-label={ui("nav.home")}>
          <LogoMark />
          <span className="site-brand-name">Aaron Wang</span>
        </Link>

        <nav id="site-menu" className="site-menu" aria-label={ui("nav.label")}>
          <ul>
            {SECTIONS.map((section) => (
              <li key={section.hash}>
                <Link viewTransition={pathname !== "/"} to={{ pathname: "/", hash: section.hash }} className="link-underline">
                  {ui(section.key)}
                </Link>
              </li>
            ))}
            <li>
              <a href={profile.resume} target="_blank" rel="noreferrer" className="link-underline">
                {ui("nav.resume")}
                <span className="visually-hidden">{ui("a11y.newTab")}</span>
              </a>
            </li>
          </ul>
        </nav>

        <div className="site-actions">
          <button
            type="button"
            className="icon-btn lang-btn"
            onClick={() => setLang(lang === "zh" ? "en" : "zh")}
            aria-label={ui("nav.lang")}
          >
            <span lang={lang === "zh" ? "en" : "zh-Hant"}>{lang === "zh" ? "EN" : "中"}</span>
          </button>
          <button
            type="button"
            className="icon-btn theme-btn"
            onClick={(event) => cycleTheme(event.currentTarget)}
            aria-label={ui(`theme.${theme}`)}
            title={ui(`theme.${theme}`)}
          >
            <ThemeIcon theme={theme} />
          </button>
          <button
            type="button"
            ref={menuButtonRef}
            className="icon-btn menu-btn"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={ui(open ? "nav.close" : "nav.menu")}
          >
            <FontAwesomeIcon icon={open ? faXmark : faBars} />
          </button>
        </div>
      </div>
    </header>
  );
}

export default SiteNav;
