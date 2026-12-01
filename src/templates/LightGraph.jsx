import { useEffect, useRef } from "react";

// Hero 背景的光點：平常靜止，只有滑鼠靠近時點亮附近的節點，光淡去後就停止重畫。
// 琥珀色留給前景的作品圖譜，背景平時只用灰與青。
// reduced-motion 或省流量模式不跟著滑鼠變化；離開畫面或分頁隱藏時暫停。
const LINK_DISTANCE = 150;
const POINTER_RADIUS = 170;

const readColors = () => {
  const style = getComputedStyle(document.documentElement);
  return {
    light: style.getPropertyValue("--light").trim() || "#f5b544",
    signal: style.getPropertyValue("--signal").trim() || "#5cc8e8",
    muted: style.getPropertyValue("--text-muted").trim() || "#93a0b1",
  };
};

// 固定亂數種子，讓每次載入的圖譜長得一樣
const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

function createNodes(width, height) {
  const random = seeded(920);
  const count = Math.round(Math.min(80, Math.max(26, (width * height) / 15000)));
  return Array.from({ length: count }, () => ({
    x: random() * width,
    y: random() * height,
    r: 1.1 + random() * 1.5,
    glow: 0,
  }));
}

function LightGraph({ targetRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const target = targetRef?.current ?? canvas?.parentElement;
    if (!canvas || !target) return undefined;

    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isStatic = reduceMotion.matches || Boolean(navigator.connection?.saveData);

    let width = 0;
    let height = 0;
    let nodes = [];
    let colors = readColors();
    let frame = null;
    let inView = true;
    const pointer = { x: -9999, y: -9999, active: false };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = createNodes(width, height);
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist > LINK_DISTANCE) continue;

          const strength = 1 - dist / LINK_DISTANCE;
          const glow = Math.max(a.glow, b.glow);
          ctx.globalAlpha = strength * (0.16 + glow * 0.5);
          ctx.strokeStyle = glow > 0.05 ? colors.light : colors.signal;
          ctx.lineWidth = 0.8 + glow * 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      for (const node of nodes) {
        const lit = node.glow > 0.05;
        if (lit) {
          ctx.globalAlpha = node.glow * 0.4;
          ctx.fillStyle = colors.light;
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.r * (3.2 + node.glow * 2), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 0.55 + node.glow * 0.4;
        ctx.fillStyle = lit ? colors.light : colors.muted;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r * (1 + node.glow * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const step = () => {
      let isSettled = true;
      for (const node of nodes) {
        const dist = Math.hypot(node.x - pointer.x, node.y - pointer.y);
        const targetGlow = pointer.active ? Math.max(0, 1 - dist / POINTER_RADIUS) : 0;
        const change = (targetGlow - node.glow) * 0.08;
        if (Math.abs(change) < 0.0005) {
          node.glow = targetGlow;
        } else {
          node.glow += change;
          isSettled = false;
        }
      }
      draw();
      frame = isSettled ? null : window.requestAnimationFrame(step);
    };

    const start = () => {
      if (isStatic || frame || !inView || document.hidden) return;
      frame = window.requestAnimationFrame(step);
    };

    const stop = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = null;
    };

    const onPointerMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
      start();
    };

    const onPointerLeave = () => {
      pointer.active = false;
      start();
    };

    const onVisibility = () => (document.hidden ? stop() : start());

    const onThemeChange = () => {
      colors = readColors();
      draw();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const viewObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    viewObserver.observe(canvas);

    const themeObserver = new MutationObserver(onThemeChange);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const schemeQuery = window.matchMedia("(prefers-color-scheme: light)");
    schemeQuery.addEventListener("change", onThemeChange);

    if (!isStatic) {
      target.addEventListener("pointermove", onPointerMove);
      target.addEventListener("pointerleave", onPointerLeave);
    }
    document.addEventListener("visibilitychange", onVisibility);

    resize();
    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      viewObserver.disconnect();
      themeObserver.disconnect();
      schemeQuery.removeEventListener("change", onThemeChange);
      target.removeEventListener("pointermove", onPointerMove);
      target.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [targetRef]);

  return <canvas ref={canvasRef} className="light-graph" aria-hidden="true" />;
}

export default LightGraph;
