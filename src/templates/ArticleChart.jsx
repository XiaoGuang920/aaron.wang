import { useId, useState } from "react";

import { useLanguage } from "../i18n/LanguageProvider";
import { findDiagram } from "../content/diagrams";

// 案例文章裡的架構圖與流程圖。資料在 src/content/diagrams.js。
// 用滑鼠指到流程圖的節點時，會標出它的連線與相連的節點；圖本身不靠這個也讀得懂。
// 手機上圖會維持可讀的最小寬度，改成在框內左右捲動。

const BOX_W = 110;
const BOX_H = 46;

const sizeOf = (node) => ({ w: node.w ?? BOX_W, h: node.h ?? BOX_H });

// 從節點中心朝 target 的方向，找到框線外 gap 的位置
function clip(node, [tx, ty], gap) {
  const { w, h } = sizeOf(node);
  const dx = tx - node.x;
  const dy = ty - node.y;
  const sx = dx ? (w / 2 + gap) / Math.abs(dx) : Infinity;
  const sy = dy ? (h / 2 + gap) / Math.abs(dy) : Infinity;
  const s = Math.min(sx, sy);
  return [node.x + dx * s, node.y + dy * s];
}

function Node({ node, t, state, ...events }) {
  const { w, h } = sizeOf(node);
  const x = node.x - w / 2;
  const y = node.y - h / 2;
  return (
    <g className={`ac-node${node.tone ? ` is-${node.tone}` : ""}${state}`} {...events}>
      {node.tone === "light" ? <rect x={x - 5} y={y - 5} width={w + 10} height={h + 10} rx="14" className="ac-halo" /> : null}
      <rect x={x} y={y} width={w} height={h} rx="10" className="ac-box" />
      <text x={node.x} y={node.sub ? node.y - 3 : node.y + 5} className="ac-label">
        {t(node.label)}
      </text>
      {node.sub ? (
        <text x={node.x} y={node.y + 13} className="ac-sub">
          {t(node.sub)}
        </text>
      ) : null}
    </g>
  );
}

function FlowChart({ diagram, t, markerId }) {
  const { nodes, edges, groups = [] } = diagram;
  const [active, setActive] = useState(null);

  const touches = (edge) => edge.from === active || edge.to === active;
  const related = new Set([active, ...edges.filter(touches).flatMap((edge) => [edge.from, edge.to])]);
  const stateOf = (isOn) => {
    if (!active) return "";
    return isOn ? " is-on" : " is-off";
  };
  return (
    <>
      {groups.map((group) => (
        <g key={group.x + group.y} className="ac-group">
          <rect x={group.x} y={group.y} width={group.w} height={group.h} rx="12" />
          <text x={group.x + 12} y={group.y + 18}>
            {t(group.label)}
          </text>
        </g>
      ))}
      {edges.map((edge) => {
        const from = nodes[edge.from];
        const to = nodes[edge.to];
        const via = edge.via ?? [];
        const start = clip(from, via[0] ?? [to.x, to.y], edge.both ? 7 : 3);
        const end = clip(to, via.at(-1) ?? [from.x, from.y], 7);
        const points = [start, ...via, end].map((point) => point.join(",")).join(" ");
        const isOn = active !== null && touches(edge);
        const tone = edge.dashed ? "-muted" : "";
        const marker = `url(#${markerId}${isOn ? "-light" : tone})`;
        return (
          <g key={`${edge.from}-${edge.to}`} className={`ac-flow${stateOf(isOn)}`}>
            <polyline
              points={points}
              className={`ac-edge${edge.dashed ? " is-dashed" : ""}`}
              markerEnd={marker}
              markerStart={edge.both ? marker : undefined}
            />
            {isOn ? <polyline points={points} pathLength="100" className={`ac-pulse${edge.both ? " is-both" : ""}`} /> : null}
            {edge.label ? (
              <text x={edge.labelAt[0]} y={edge.labelAt[1]} className="ac-edge-label">
                {t(edge.label)}
              </text>
            ) : null}
          </g>
        );
      })}
      {Object.entries(nodes).map(([id, node]) => (
        <Node
          key={id}
          node={node}
          t={t}
          state={stateOf(related.has(id))}
          onPointerEnter={(event) => event.pointerType === "mouse" && setActive(id)}
          onPointerLeave={() => setActive(null)}
        />
      ))}
    </>
  );
}

// 四個頁面的線框示意
function Screens({ diagram, t }) {
  const { panels } = diagram;
  const W = 340;
  const H = 160;
  const slots = [
    [10, 34],
    [370, 34],
    [10, 236],
    [370, 236],
  ];
  const frames = Object.keys(panels).map((key, i) => [key, ...slots[i]]);

  const content = {
    home: (x, y) => (
      <>
        <text x={x + 20} y={y + 44} className="ac-clock">
          12:57
        </text>
        <circle cx={x + 200} cy={y + 36} r="14" className="ac-lit" />
        <rect x={x + 186} y={y + 38} width="46" height="16" rx="8" className="ac-fill" />
        <rect x={x + 248} y={y + 26} width="70" height="8" rx="4" className="ac-ink" />
        <rect x={x + 248} y={y + 42} width="48" height="8" rx="4" className="ac-ink" />
        <rect x={x + 20} y={y + 70} width="150" height="72" rx="6" className="ac-fill" />
        <path d={`M${x + 86} ${y + 94} l20 12 l-20 12z`} className="ac-play" />
        <rect x={x + 186} y={y + 70} width="134" height="72" rx="6" className="ac-fill" />
        <rect x={x + 198} y={y + 84} width="80" height="7" rx="3.5" className="ac-ink" />
        <rect x={x + 198} y={y + 100} width="104" height="7" rx="3.5" className="ac-ink" />
        <rect x={x + 198} y={y + 116} width="60" height="7" rx="3.5" className="ac-ink" />
      </>
    ),
    album: (x, y) => (
      <>
        {[0, 1, 2, 3].map((col) =>
          [0, 1].map((row) => (
            <rect
              key={`${col}-${row}`}
              x={x + 20 + col * 78}
              y={y + 20 + row * 62}
              width="66"
              height="52"
              rx="5"
              className={col === 1 && row === 0 ? "ac-lit-soft" : "ac-fill"}
            />
          )),
        )}
        <path d={`M${x + 250} ${y + 146} h-140`} className="ac-swipe" />
        <path d={`M${x + 118} ${y + 140} l-8 6 l8 6`} className="ac-swipe" />
      </>
    ),
    events: (x, y) => (
      <>
        {[0, 1, 2, 3].map((row) => (
          <rect key={row} x={x + 20} y={y + 20 + row * 30} width="74" height="20" rx="10" className={row === 0 ? "ac-lit-soft" : "ac-fill"} />
        ))}
        {Array.from({ length: 28 }, (_, i) => (
          <rect
            key={i}
            x={x + 112 + (i % 7) * 30}
            y={y + 20 + Math.floor(i / 7) * 22}
            width="24"
            height="16"
            rx="3"
            className={i === 9 || i === 17 ? "ac-lit-soft" : "ac-fill"}
          />
        ))}
        <rect x={x + 112} y={y + 116} width="150" height="7" rx="3.5" className="ac-ink" />
        <rect x={x + 112} y={y + 132} width="196" height="7" rx="3.5" className="ac-ink" />
      </>
    ),
    people: (x, y) => (
      <>
        {[0, 1, 2, 3, 4].map((col) =>
          [0, 1].map((row) => {
            const cx = x + 20 + col * 62;
            const cy = y + 18 + row * 64;
            return (
              <g key={`${col}-${row}`}>
                <rect x={cx} y={cy} width="52" height="56" rx="6" className="ac-fill" />
                <circle cx={cx + 26} cy={cy + 20} r="10" className="ac-ink" />
                <rect x={cx + 10} y={cy + 38} width="32" height="6" rx="3" className="ac-ink" />
              </g>
            );
          }),
        )}
      </>
    ),
    bind: (x, y) => (
      <>
        <rect x={x + 14} y={y + 14} width="150" height="132" rx="6" className="ac-fill" />
        <path d={`M${x + 24} ${y + 60} q40 -30 70 6 t60 -10`} className="ac-map-road" />
        <path d={`M${x + 40} ${y + 130} q30 -50 110 -60`} className="ac-map-road" />
        <circle cx={x + 92} cy={y + 76} r="12" className="ac-glow" />
        <circle cx={x + 92} cy={y + 76} r="5" className="ac-lit" />
        {[0, 1, 2, 3, 4].map((row) => (
          <rect key={row} x={x + 180} y={y + 18 + row * 20} width={row === 4 ? 100 : 146} height="12" rx="3" className="ac-fill" />
        ))}
        <rect x={x + 286} y={y + 98} width="40" height="12" rx="3" className="ac-lit-soft" />
        <rect x={x + 180} y={y + 126} width="146" height="16" rx="4" className="ac-ink" />
      </>
    ),
    dashboard: (x, y) => (
      <>
        {[0, 1, 2].map((col) => (
          <g key={col}>
            <rect x={x + 16 + col * 80} y={y + 16} width="70" height="38" rx="5" className={col === 2 ? "ac-lit-soft" : "ac-fill"} />
            <rect x={x + 26 + col * 80} y={y + 24} width="30" height="6" rx="3" className="ac-ink" />
            <rect x={x + 26 + col * 80} y={y + 36} width="20" height="10" rx="3" className="ac-ink-solid" />
          </g>
        ))}
        <rect x={x + 16} y={y + 66} width="308" height="14" rx="3" className="ac-ink" />
        {[0, 1, 2, 3].map((row) => (
          <g key={row}>
            <rect x={x + 16} y={y + 88 + row * 17} width="250" height="11" rx="3" className="ac-fill" />
            <rect x={x + 276} y={y + 88 + row * 17} width="48" height="11" rx="5.5" className={row === 1 ? "ac-lit-soft" : "ac-fill"} />
          </g>
        ))}
      </>
    ),
    reply: (x, y) => (
      <>
        <rect x={x + 16} y={y + 14} width="308" height="30" rx="5" className="ac-fill" />
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={x + 30 + i * 13} cy={y + 29} r="4.5" className={i < 4 ? "ac-lit" : "ac-ink"} />
        ))}
        <rect x={x + 104} y={y + 25} width="90" height="8" rx="4" className="ac-ink" />
        <rect x={x + 16} y={y + 52} width="308" height="38" rx="5" className="ac-fill" />
        <rect x={x + 26} y={y + 64} width="120" height="7" rx="3.5" className="ac-ink" />
        <rect x={x + 16} y={y + 98} width="308" height="50" rx="5" className="ac-lit-soft" />
        <rect x={x + 26} y={y + 110} width="230" height="7" rx="3.5" className="ac-ink" />
        <rect x={x + 26} y={y + 124} width="180" height="7" rx="3.5" className="ac-ink" />
      </>
    ),
    profile: (x, y) => (
      <>
        <circle cx={x + 50} cy={y + 44} r="24" className="ac-fill" />
        <circle cx={x + 50} cy={y + 38} r="8" className="ac-ink" />
        <rect x={x + 92} y={y + 18} width="232" height="52" rx="6" className="ac-fill" />
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={x + 106 + i * 12} cy={y + 52} r="4" className={i < 4 ? "ac-lit" : "ac-ink"} />
        ))}
        <rect x={x + 106} y={y + 30} width="110" height="7" rx="3.5" className="ac-ink" />
        {[0, 1, 2].map((row) => (
          <rect key={row} x={x + 16} y={y + 84 + row * 18} width="308" height="12" rx="3" className="ac-fill" />
        ))}
        <rect x={x + 16} y={y + 138} width="308" height="14" rx="3" className="ac-lit-soft" />
        <path d={`M${x + 306} ${y + 143} l4 4 l4 -4`} className="ac-swipe" />
      </>
    ),
  };

  return frames.map(([key, x, y]) => (
    <g key={key}>
      <text x={x} y={y - 12} className="ac-panel-title">
        {t(panels[key].title)}
        <tspan className="ac-panel-note" dx="10">
          {t(panels[key].note)}
        </tspan>
      </text>
      <rect x={x} y={y} width={W} height={H} rx="10" className="ac-box" />
      {content[key](x, y)}
    </g>
  ));
}

// Pepper's ghost：螢幕朝下，畫面經 45° 透明板反射，看起來像浮在板子後方
function Hologram({ diagram, t, markerId }) {
  const { labels } = diagram;
  const hits = [
    [330, 200],
    [370, 160],
    [410, 120],
  ];
  const eye = [110, 160];
  return (
    <>
      <rect x="300" y="34" width="140" height="18" rx="4" className="ac-box" />
      <rect x="312" y="48" width="116" height="4" className="ac-lit" />
      <text x="370" y="24" className="ac-sub">
        {t(labels.screen)}
      </text>

      {hits.map(([x, y]) => (
        <g key={x}>
          <line x1={x} y1="56" x2={x} y2={y - 4} className="ac-ray" markerEnd={`url(#${markerId}-light)`} />
          <line x1={x} y1={y} x2={eye[0] + 22} y2={eye[1]} className="ac-ray" />
          <line x1={x} y1={y} x2="560" y2={y} className="ac-ray is-virtual" />
        </g>
      ))}

      <line x1="290" y1="240" x2="450" y2="80" className="ac-glass" />
      <text x="460" y="78" className="ac-sub is-start">
        {t(labels.glass)}
      </text>

      {/* 觀眾 */}
      <path d={`M${eye[0] - 18} ${eye[1]} Q${eye[0]} ${eye[1] - 14} ${eye[0] + 18} ${eye[1]} Q${eye[0]} ${eye[1] + 14} ${eye[0] - 18} ${eye[1]}z`} className="ac-box" />
      <circle cx={eye[0]} cy={eye[1]} r="6" className="ac-ink-solid" />
      <text x={eye[0]} y={eye[1] + 36} className="ac-label">
        {t(labels.viewer)}
      </text>

      {/* 虛像：機器人 */}
      <g className="ac-ghost">
        <rect x="560" y="102" width="56" height="46" rx="14" />
        <circle cx="578" cy="124" r="4" />
        <circle cx="598" cy="124" r="4" />
        <rect x="566" y="154" width="44" height="56" rx="12" />
        <line x1="588" y1="102" x2="588" y2="88" />
        <circle cx="588" cy="84" r="4" />
      </g>
      <text x="588" y="238" className="ac-label">
        {t(labels.ghost)}
      </text>

      <text x="40" y="262" className="ac-sub is-start">
        {t(labels.talk)}
      </text>
    </>
  );
}

function ArticleChart({ name, caption }) {
  const { t } = useLanguage();
  const markerId = useId().replace(/:/g, "");
  const captionId = `${markerId}-caption`;
  const diagram = findDiagram(name);
  if (!diagram) return null;

  const Body = { flow: FlowChart, screens: Screens, hologram: Hologram }[diagram.kind];

  return (
    <figure className="article-chart">
      {/* 手機上圖會在框內左右捲動，框要能用鍵盤聚焦；圖的說明只由 figcaption 提供一次 */}
      <div className="article-chart-frame" tabIndex={0} role="region" aria-labelledby={captionId}>
        <svg
          viewBox={`0 0 ${diagram.width} ${diagram.height}`}
          style={{ "--chart-min": `${Math.round(diagram.width * 0.78)}px` }}
          aria-hidden="true"
        >
          <defs>
            {[
              ["", "ac-arrow"],
              ["-muted", "ac-arrow is-muted"],
              ["-light", "ac-arrow is-light"],
            ].map(([suffix, className]) => (
              <marker
                key={suffix}
                id={`${markerId}${suffix}`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                markerUnits="userSpaceOnUse"
                orient="auto-start-reverse"
              >
                <path d="M0 0 L10 5 L0 10z" className={className} />
              </marker>
            ))}
          </defs>
          <Body diagram={diagram} t={t} markerId={markerId} />
        </svg>
      </div>
      <figcaption id={captionId}>{caption}</figcaption>
    </figure>
  );
}

export default ArticleChart;
