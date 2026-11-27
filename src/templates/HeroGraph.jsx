import { useState } from "react";
import { Link } from "react-router-dom";

import { useLanguage } from "../i18n/LanguageProvider";
import { heroGraph } from "../content/profile";
import { findWork } from "../content/work";
import { loadWorkPage } from "../utils/preload";

// Hero 右側的光點圖譜：中心是我，琥珀節點是作品，灰色節點是技術。
// 滑到（或 Tab 到）作品時，它的連線與技術會亮起來；點下去進到案例頁。
const HUB = { x: 300, y: 260 };

const LABEL_OFFSET = {
  above: { dx: 0, dy: -18, anchor: "middle" },
  below: { dx: 0, dy: 26, anchor: "middle" },
  left: { dx: -16, dy: 5, anchor: "end" },
  right: { dx: 16, dy: 5, anchor: "start" },
  "above-start": { dx: -6, dy: -16, anchor: "start" },
};

function Label({ node, text, className }) {
  const offset = LABEL_OFFSET[node.label];
  return (
    <text x={node.x + offset.dx} y={node.y + offset.dy} textAnchor={offset.anchor} className={className}>
      {text}
    </text>
  );
}

function HeroGraph() {
  const { t, ui } = useLanguage();
  const [active, setActive] = useState(null);
  const { works, skills } = heroGraph;

  const position = Object.fromEntries(works.map((work) => [work.slug, work]));
  const state = (slugs) => {
    if (!active) return "";
    return slugs.includes(active) ? "is-lit" : "is-dim";
  };

  return (
    <nav className="hero-graph" aria-label={ui("hero.graph")}>
      <svg viewBox="0 0 600 520" role="presentation">
        {/* 作品與技術的連線 */}
        {skills.flatMap((skill) =>
          skill.works.map((slug) => (
            <line
              key={`${skill.id}-${slug}`}
              x1={position[slug].x}
              y1={position[slug].y}
              x2={skill.x}
              y2={skill.y}
              className={`hg-edge ${state([slug])}`}
            />
          )),
        )}

        {/* 我和作品之間的主幹，光點沿線流動 */}
        {works.map((work, index) => (
          <g key={work.slug} className={state([work.slug])}>
            <line x1={HUB.x} y1={HUB.y} x2={work.x} y2={work.y} className="hg-trunk" />
            <line
              x1={HUB.x}
              y1={HUB.y}
              x2={work.x}
              y2={work.y}
              pathLength="100"
              className="hg-pulse"
              style={{ animationDelay: `${index * 0.55}s` }}
            />
          </g>
        ))}

        {skills.map((skill) => (
          <g key={skill.id} className={`hg-skill ${state(skill.works)}`}>
            <circle cx={skill.x} cy={skill.y} r="4" />
            <Label node={skill} text={skill.id} className="hg-skill-label" />
          </g>
        ))}

        <g className="hg-hub" aria-hidden="true">
          <circle cx={HUB.x} cy={HUB.y} r="26" className="hg-hub-ring" />
          <circle cx={HUB.x} cy={HUB.y} r="16" className="hg-hub-glow" />
          <circle cx={HUB.x} cy={HUB.y} r="9" className="hg-hub-core" />
        </g>

        {works.map((work) => (
          <Link viewTransition
            key={work.slug}
            to={`/work/${work.slug}`}
            className={`hg-work ${state([work.slug])}`}
            aria-label={`${t(work.name)} · ${t(findWork(work.slug)?.title)}`}
            onPointerEnter={() => {
              setActive(work.slug);
              loadWorkPage();
            }}
            onPointerLeave={() => setActive(null)}
            onFocus={() => {
              setActive(work.slug);
              loadWorkPage();
            }}
            onBlur={() => setActive(null)}
          >
            {/* 透明的大圓是觸控目標：手機上圖譜縮到約 0.57 倍，r=42 才有 44px 以上 */}
            <circle cx={work.x} cy={work.y} r="42" className="hg-hit" />
            <circle cx={work.x} cy={work.y} r="14" className="hg-work-glow" />
            <circle cx={work.x} cy={work.y} r="7" className="hg-work-core" />
            <Label node={work} text={t(work.name)} className="hg-work-label" />
          </Link>
        ))}
      </svg>
    </nav>
  );
}

export default HeroGraph;
