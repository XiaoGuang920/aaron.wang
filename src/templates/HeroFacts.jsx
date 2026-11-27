import { useEffect, useState } from "react";

import { useLanguage } from "../i18n/LanguageProvider";
import { facts } from "../content/profile";

const DURATION = 1400;
const START_DELAY = 700;

// 跟著 Hero 進場跑一次；reduced-motion 直接顯示最終值
function useCountUp(target, enabled) {
  const [value, setValue] = useState(enabled ? 0 : target);

  useEffect(() => {
    if (!enabled) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return undefined;
    }

    let frame;
    let start;
    const tick = (now) => {
      start ??= now;
      const progress = Math.min(1, (now - start) / DURATION);
      setValue(Math.round(target * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    const timer = setTimeout(() => {
      frame = requestAnimationFrame(tick);
    }, START_DELAY);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [target, enabled]);

  return value;
}

function Fact({ fact, countUp }) {
  const { t } = useLanguage();
  const value = useCountUp(fact.value, countUp);

  return (
    <li className="hero-fact">
      <span className="hero-fact-value" aria-hidden="true">
        {fact.prefix}
        {value}
        {fact.suffix}
      </span>
      <span className="visually-hidden">
        {fact.prefix}
        {fact.value}
        {fact.suffix}{" "}
      </span>
      <span className="hero-fact-label">{t(fact.label)}</span>
    </li>
  );
}

function HeroFacts({ style, countUp = true }) {
  const { ui } = useLanguage();

  return (
    <ul className="hero-facts hero-in" style={style} aria-label={ui("hero.facts")}>
      {facts.map((fact) => (
        <Fact key={fact.label.en} fact={fact} countUp={countUp} />
      ))}
    </ul>
  );
}

export default HeroFacts;
