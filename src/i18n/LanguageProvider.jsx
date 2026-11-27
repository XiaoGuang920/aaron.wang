import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import strings from "./strings";

const STORAGE_KEY = "lang";
const HTML_LANG = { zh: "zh-Hant", en: "en" };

const LanguageContext = createContext(null);

const readStoredLang = () => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "zh" || stored === "en") return stored;
  } catch {
    // storage 不可用（無痕、封鎖）時改用瀏覽器語言
  }
  return navigator.language?.toLowerCase().startsWith("zh") ? "zh" : "en";
};

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readStoredLang);

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang];
  }, [lang]);

  const setLang = useCallback((next) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // 只是偏好設定，存不了也不影響使用
    }
  }, []);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      // 取雙語物件的當前語言值：t({ zh, en })
      t: (entry) => (entry && typeof entry === "object" ? entry[lang] ?? entry.zh : entry),
      // 取介面字串：ui("nav.work")
      ui: (key) => strings[lang][key] ?? strings.zh[key] ?? key,
    }),
    [lang, setLang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}
