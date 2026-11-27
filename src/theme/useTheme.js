import { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";

// 與 index.html <head> 內的 inline script 共用同一個 key，避免首次渲染閃色
const STORAGE_KEY = "theme";
const ORDER = ["system", "light", "dark"];

const readStoredTheme = () => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (ORDER.includes(stored)) return stored;
  } catch {
    // storage 不可用時跟隨系統
  }
  return "system";
};

const applyTheme = (theme) => {
  const root = document.documentElement;
  if (theme === "system") {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", theme);
  }
};

// 切換時新主題從按鈕的位置以圓形擴散開來（View Transitions API）。
// 不支援或 reduced-motion 時直接切換。
const revealFrom = (origin, update) => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduce || !origin) {
    update();
    return;
  }

  const rect = origin.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const root = document.documentElement;
  root.style.setProperty("--vt-x", `${x}px`);
  root.style.setProperty("--vt-y", `${y}px`);
  root.style.setProperty("--vt-r", `${radius}px`);
  root.classList.add("theme-switching");

  const transition = document.startViewTransition(update);
  transition.finished.finally(() => root.classList.remove("theme-switching"));
};

export default function useTheme() {
  const [theme, setTheme] = useState(readStoredTheme);

  useEffect(() => {
    applyTheme(theme);
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // 只是偏好設定
    }
  }, [theme]);

  // origin：觸發切換的按鈕，動畫從它的中心開始
  const cycleTheme = useCallback(
    (origin) => {
      const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
      revealFrom(origin, () => {
        applyTheme(next);
        flushSync(() => setTheme(next));
      });
    },
    [theme],
  );

  return { theme, cycleTheme };
}
