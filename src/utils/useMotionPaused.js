import { useCallback, useState } from "react";

// Hero 圖譜的自動動態是否暫停。記在 localStorage，下次造訪沿用。
const STORAGE_KEY = "motion";

const readStored = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "paused";
  } catch {
    return false;
  }
};

export function useMotionPaused() {
  const [paused, setPaused] = useState(readStored);

  const toggle = useCallback(() => {
    const next = !paused;
    setPaused(next);
    try {
      if (next) window.localStorage.setItem(STORAGE_KEY, "paused");
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // 只是偏好設定
    }
  }, [paused]);

  return [paused, toggle];
}
