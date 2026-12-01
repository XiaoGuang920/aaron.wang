import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPause, faPlay } from "@fortawesome/free-solid-svg-icons";

import { useLanguage } from "../i18n/LanguageProvider";
import { heroGraph } from "../content/profile";
import { findWork } from "../content/work";
import { isPlainClick } from "../utils/plainClick";
import { loadWorkPage } from "../utils/preload";
import { useHeroScene } from "../utils/useHeroScene";
import { useMotionPaused } from "../utils/useMotionPaused";

// Hero 右側的光點圖譜：中心是我，琥珀節點是作品，灰色節點是技術。
// 滑到（或 Tab 到）作品時，光先到它的技術，再到共用這些技術的其他作品；
// 點下去時，節點的光會飛進案例頁標題前的光點（View Transition 的 work-light）。
// 桌機會在閒置時升級成 3D（useHeroScene）：光點與連線改由 WebGL 畫，
// 這裡的文字與連結保留，帶 data-node 的元素會跟著 3D 節點移動。
const HUB = { x: 300, y: 260 };

const GRAPH = { hub: HUB, ...heroGraph };

// SVG 單位，和 .hg-work-core 的直徑相同
const CORE_SIZE = 14;

// 告訴案例頁要接續的是光點
const FROM_GRAPH = { from: "graph" };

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
  const { works, skills } = GRAPH;

  const rootRef = useRef(null);
  const svgRef = useRef(null);
  const sparkRef = useRef(null);
  const flightRef = useRef(null);
  const [isFlying, setIsFlying] = useState(false);
  const navigate = useNavigate();
  const [paused, togglePaused] = useMotionPaused();
  const { is3d, flyTo, scaleOf } = useHeroScene({ rootRef, svgRef, graph: GRAPH, active, paused });

  useEffect(() => () => window.clearTimeout(flightRef.current), []);

  // 換頁前在節點上放一個同樣大小的光點，瀏覽器會把它移到案例頁的光點
  const placeSpark = (slug) => {
    const spark = sparkRef.current;
    const core = svgRef.current.querySelector(`[data-node="${CSS.escape(slug)}"] .hg-work-core`);
    const box = core.getBoundingClientRect();
    const root = rootRef.current.getBoundingClientRect();
    const unit = svgRef.current.getBoundingClientRect().width / 600;
    const size = CORE_SIZE * unit * scaleOf(slug);
    Object.assign(spark.style, {
      width: `${size}px`,
      height: `${size}px`,
      left: `${box.left + box.width / 2 - root.left - size / 2}px`,
      top: `${box.top + box.height / 2 - root.top - size / 2}px`,
      opacity: 1,
      viewTransitionName: "work-light",
    });
  };

  // 3D 時先把鏡頭短推向節點再換頁。開新分頁等操作維持連結原本的行為，鍵盤（detail 為 0）不推鏡。
  const onWorkClick = (event, slug) => {
    if (isFlying) {
      event.preventDefault();
      return;
    }
    if (!isPlainClick(event)) return;
    const duration = event.detail === 0 || paused ? 0 : flyTo(slug);
    if (!duration) {
      placeSpark(slug);
      return;
    }
    event.preventDefault();
    setIsFlying(true);
    flightRef.current = window.setTimeout(() => {
      placeSpark(slug);
      navigate(`/work/${slug}`, { viewTransition: true, state: FROM_GRAPH });
    }, duration);
  };

  const position = Object.fromEntries(works.map((work) => [work.slug, work]));
  // 和目前作品共用技術的作品
  const near = new Set(skills.filter((skill) => skill.works.includes(active)).flatMap((skill) => skill.works));
  const workState = (slug) => {
    if (!active) return "";
    if (slug === active) return "is-lit";
    return near.has(slug) ? "is-near" : "is-dim";
  };
  const skillState = (skill) => {
    if (!active) return "";
    return skill.works.includes(active) ? "is-lit" : "is-dim";
  };
  const edgeState = (skill, slug) => {
    if (!active || slug === active) return active ? "is-lit" : "";
    return skill.works.includes(active) ? "is-near" : "is-dim";
  };

  return (
    <>
      <nav
        ref={rootRef}
        className={`hero-graph${is3d ? " is-3d" : ""}${isFlying ? " is-flying" : ""}${paused ? " is-paused" : ""}`}
        aria-label={ui("hero.graph")}
      >
        <svg ref={svgRef} viewBox="0 0 600 520" role="presentation">
          {/* 作品與技術的連線 */}
          {skills.flatMap((skill) =>
            skill.works.map((slug) => (
              <line
                key={`${skill.id}-${slug}`}
                x1={position[slug].x}
                y1={position[slug].y}
                x2={skill.x}
                y2={skill.y}
                className={`hg-edge ${edgeState(skill, slug)}`}
              />
            )),
          )}

          {/* 我和作品之間的主幹，光點沿線流動 */}
          {works.map((work, index) => (
            <g key={work.slug} className={active ? (work.slug === active ? "is-lit" : "is-dim") : ""}>
              <line x1={HUB.x} y1={HUB.y} x2={work.x} y2={work.y} className="hg-trunk" />
              <line
                x1={HUB.x}
                y1={HUB.y}
                x2={work.x}
                y2={work.y}
                pathLength="100"
                className="hg-pulse"
                style={{ animationDelay: `${index * 0.12}s` }}
              />
            </g>
          ))}

          {skills.map((skill) => (
            <g key={skill.id} data-node={skill.id} className={`hg-skill ${skillState(skill)}`}>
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
              data-node={work.slug}
              onClick={(event) => onWorkClick(event, work.slug)}
              to={`/work/${work.slug}`}
              state={FROM_GRAPH}
              className={`hg-work ${workState(work.slug)}`}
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
        <span ref={sparkRef} className="hg-spark" aria-hidden="true" />
      </nav>
      <button type="button" className="hg-pause" onClick={togglePaused} aria-label={ui(paused ? "hero.play" : "hero.pause")}>
        <FontAwesomeIcon icon={paused ? faPlay : faPause} />
      </button>
    </>
  );
}

export default HeroGraph;
