import { useEffect, useLayoutEffect, useRef, useState } from "react";

// 決定 Hero 圖譜要不要升級成 3D，並管理 three.js 場景的載入與釋放。
// 只在寬螢幕＋滑鼠、沒有開減少動態效果與省流量時載入；其他情況與任何失敗都維持 SVG。
// 網址加 ?hero=2d 固定用 SVG，?hero=3d 允許軟體算圖（比較與測試用）。
const CAPABLE = "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

// 等 Hero 進場與文字時刻（約 2.4 秒）播完再展開，不同時搶注意力
const ENTRANCE_MS = 2400;

let sceneModule = null; // 載入過就留著，回到首頁時可以在第一次繪製前接上
let gaveUp = false; // 這次造訪已確認跑不動，就不再嘗試

export function useHeroScene({ rootRef, svgRef, graph, active, paused }) {
  const sceneRef = useRef(null);
  const [is3d, setIs3d] = useState(false);
  // 場景建立時才讀目前的值；之後的變化由下面的 effect 通知
  const pausedRef = useRef(paused);
  useLayoutEffect(() => {
    pausedRef.current = paused;
    sceneRef.current?.setPaused(paused);
  }, [paused]);

  useLayoutEffect(() => {
    const mode = new URLSearchParams(window.location.search).get("hero");
    if (mode === "2d" || (gaveUp && mode !== "3d")) return undefined;

    const query = window.matchMedia(CAPABLE);
    let run = 0; // 每次開始或停止都加一，過期的非同步結果就會被忽略
    let idle = null;
    let timer = null;

    const stop = () => {
      run += 1;
      window.clearTimeout(timer);
      if (idle) window.cancelIdleCallback(idle);
      idle = null;
      sceneRef.current?.dispose();
      sceneRef.current = null;
      setIs3d(false);
    };

    const fail = () => {
      gaveUp = true;
      stop();
    };

    const mount = (instant) => {
      try {
        sceneRef.current = sceneModule.createHeroScene({
          root: rootRef.current,
          svg: svgRef.current,
          graph,
          instant: instant || pausedRef.current,
          paused: pausedRef.current,
          allowSlow: mode === "3d",
          onFail: fail,
        });
        setIs3d(true);
      } catch {
        fail(); // 沒有 WebGL2，或瀏覽器只有軟體算圖
      }
    };

    const load = async (id) => {
      try {
        sceneModule ??= await import("./heroScene");
      } catch {
        return; // 網路失敗就維持 SVG，下次回首頁再試
      }
      if (id === run) mount(false);
    };

    const start = () => {
      if (!query.matches || navigator.connection?.saveData) return;
      if (sceneModule) {
        mount(true);
        return;
      }
      run += 1;
      const id = run;
      timer = window.setTimeout(() => {
        if ("requestIdleCallback" in window) idle = window.requestIdleCallback(() => load(id), { timeout: 2000 });
        else load(id);
      }, ENTRANCE_MS);
    };

    const onChange = () => {
      stop();
      start();
    };

    start();
    query.addEventListener("change", onChange);
    return () => {
      query.removeEventListener("change", onChange);
      stop();
    };
  }, [rootRef, svgRef, graph]);

  useEffect(() => {
    sceneRef.current?.setActive(active);
  }, [active, is3d]);

  // 鏡頭推向作品，回傳動畫長度；目前是 SVG 時回傳 0，由呼叫端直接換頁
  const flyTo = (slug) => {
    if (!sceneRef.current) return 0;
    sceneRef.current.flyTo(slug);
    return sceneModule.FLY_MS;
  };

  // 節點目前因透視放大了幾倍，讓帶去案例頁的光點大小一致
  const scaleOf = (slug) => sceneRef.current?.scaleOf(slug) ?? 1;

  return { is3d, flyTo, scaleOf };
}
