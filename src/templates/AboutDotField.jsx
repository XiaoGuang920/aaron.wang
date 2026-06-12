import { useEffect, useMemo, useRef } from "react";

const DOT_COUNT = 140;
const BASE_OPACITY = 0.46;

function AboutDotField({ targetRef }) {
  const fieldRef = useRef(null);
  const dotsRef = useRef([]);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });
  const rafRef = useRef(null);

  const dots = useMemo(
    () =>
      Array.from({ length: DOT_COUNT }, (_, index) => {
        const column = index % 14;
        const row = Math.floor(index / 14);

        return {
          id: `dot-${index}`,
          x: 8 + column * 6.5 + (row % 2 === 0 ? 1.4 : -1.4),
          y: 16 + row * 7.6 + (column % 3 === 0 ? 1.8 : -1.2),
          size: 0.82,
          shape: index % 6,
        };
      }),
    []
  );

  useEffect(() => {
    const targetEl = targetRef?.current;
    const fieldEl = fieldRef.current;

    if (!targetEl || !fieldEl) {
      return undefined;
    }

    const resetDots = () => {
      dotsRef.current.forEach((dot) => {
        if (!dot) return;
        dot.style.transform = "translate3d(0, 0, 0) scale(1)";
        dot.style.opacity = `${BASE_OPACITY}`;
      });
    };

    const updateDots = () => {
      const { x: pointerX, y: pointerY, active } = pointerRef.current;

      dotsRef.current.forEach((dot) => {
        if (!dot) return;

        const dotX = Number(dot.dataset.x);
        const dotY = Number(dot.dataset.y);
        const dx = pointerX - dotX;
        const dy = pointerY - dotY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const falloff = active ? Math.max(0, 1 - distance / 0.22) : 0;
        const push = active ? falloff * 18 : 0;
        const scale = 1 + falloff * 1.8;
        const glow = BASE_OPACITY + falloff * 0.34;
        const offsetX = distance > 0 ? (-dx / distance) * push : 0;
        const offsetY = distance > 0 ? (-dy / distance) * push : 0;

        dot.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${scale})`;
        dot.style.opacity = `${glow}`;
      });

      if (pointerRef.current.active) {
        rafRef.current = window.requestAnimationFrame(updateDots);
      } else {
        resetDots();
        rafRef.current = null;
      }
    };

    const setPointer = (clientX, clientY, active) => {
      const rect = fieldEl.getBoundingClientRect();
      pointerRef.current = {
        x: (clientX - rect.left) / rect.width,
        y: (clientY - rect.top) / rect.height,
        active,
      };

      if (active && !rafRef.current) {
        rafRef.current = window.requestAnimationFrame(updateDots);
      }
    };

    const handleMouseMove = (event) => {
      setPointer(event.clientX, event.clientY, true);
    };

    const handleTouchMove = (event) => {
      const touch = event.touches?.[0];
      if (!touch) return;
      setPointer(touch.clientX, touch.clientY, true);
    };

    const handleLeave = () => {
      pointerRef.current = { x: -1, y: -1, active: false };
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      resetDots();
    };

    targetEl.addEventListener("mousemove", handleMouseMove);
    targetEl.addEventListener("touchmove", handleTouchMove, { passive: true });
    targetEl.addEventListener("mouseleave", handleLeave);
    targetEl.addEventListener("touchend", handleLeave);

    resetDots();

    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
      targetEl.removeEventListener("mousemove", handleMouseMove);
      targetEl.removeEventListener("touchmove", handleTouchMove);
      targetEl.removeEventListener("mouseleave", handleLeave);
      targetEl.removeEventListener("touchend", handleLeave);
    };
  }, [targetRef]);

  return (
    <div ref={fieldRef} className="about-dot-field" aria-hidden>
      {dots.map((dot, index) => (
        <span
          key={dot.id}
          ref={(node) => {
            dotsRef.current[index] = node;
          }}
          className="about-dot"
          data-shape={dot.shape}
          data-x={dot.x / 100}
          data-y={dot.y / 100}
          style={{
            left: `${dot.x}%`,
            top: `${dot.y}%`,
            width: `${dot.size}rem`,
            height: `${dot.size}rem`,
          }}
        />
      ))}
    </div>
  );
}

export default AboutDotField;
