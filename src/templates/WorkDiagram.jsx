// 作品卡片上的小示意圖：只表達概念，不是實際架構圖。
// 平常靜止，指到（或 Tab 到）作品卡時光點才沿線流動；案例頁的示意圖進場播一次。
// isShared：換頁時讓卡片和案例頁的示意圖接續（View Transition 的 work-diagram）。

function Graph() {
  const leaves = [
    [40, 30],
    [200, 26],
    [34, 108],
    [206, 112],
    [120, 18],
    [124, 124],
  ];
  return (
    <>
      {leaves.map(([x, y], i) => (
        <g key={i}>
          <line x1="120" y1="70" x2={x} y2={y} className="wd-line" />
          <line x1="120" y1="70" x2={x} y2={y} className="wd-pulse" style={{ animationDelay: `${i * 0.35}s` }} />
        </g>
      ))}
      <line x1="40" y1="30" x2="34" y2="108" className="wd-line wd-faint" />
      <line x1="200" y1="26" x2="206" y2="112" className="wd-line wd-faint" />
      {leaves.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5" className="wd-node" />
      ))}
      <circle cx="120" cy="70" r="16" className="wd-glow" />
      <circle cx="120" cy="70" r="9" className="wd-hub" />
    </>
  );
}

function Lanes() {
  const lanes = [
    ["input", 0.62],
    ["output", 0.48],
    ["retrieval", 0.55],
    ["iteration", 0.36],
  ];
  return (
    <>
      {lanes.map(([label, ratio], i) => {
        const y = 24 + i * 28;
        return (
          <g key={label}>
            <text x="14" y={y + 4} className="wd-label">
              {label}
            </text>
            <rect x="92" y={y - 6} width="134" height="12" rx="6" className="wd-track" />
            <rect x="92" y={y - 6} width={134 * ratio} height="12" rx="6" className="wd-bar" style={{ animationDelay: `${i * 0.15}s` }} />
          </g>
        );
      })}
    </>
  );
}

function Pipeline() {
  const stages = [28, 84, 140];
  const outputs = [34, 70, 106];
  return (
    <>
      <line x1="28" y1="70" x2="140" y2="70" className="wd-line" />
      <line x1="28" y1="70" x2="140" y2="70" className="wd-pulse wd-pulse-long" />
      {outputs.map((y, i) => (
        <g key={y}>
          <line x1="140" y1="70" x2="206" y2={y} className="wd-line" />
          <line x1="140" y1="70" x2="206" y2={y} className="wd-pulse" style={{ animationDelay: `${0.9 + i * 0.3}s` }} />
          <rect x="198" y={y - 9} width="18" height="18" rx="5" className="wd-box" />
        </g>
      ))}
      {stages.map((x, i) => (
        <rect key={x} x={x - 14} y="56" width="28" height="28" rx="7" className={i === 1 ? "wd-hub-rect" : "wd-box"} />
      ))}
    </>
  );
}

function Stream() {
  const sources = [18, 40, 62, 84, 106, 128];
  return (
    <>
      {sources.map((y, i) => (
        <g key={y}>
          <path d={`M14 ${y} C 90 ${y}, 120 70, 170 70`} className="wd-line" fill="none" />
          <path d={`M14 ${y} C 90 ${y}, 120 70, 170 70`} className="wd-pulse" fill="none" style={{ animationDelay: `${i * 0.25}s` }} />
          <circle cx="14" cy={y} r="3.5" className="wd-node" />
        </g>
      ))}
      <line x1="170" y1="70" x2="226" y2="70" className="wd-line" />
      <circle cx="176" cy="70" r="16" className="wd-glow" />
      <circle cx="176" cy="70" r="9" className="wd-hub" />
      <rect x="208" y="58" width="24" height="24" rx="6" className="wd-box" />
    </>
  );
}

function Gesture() {
  return (
    <>
      <rect x="30" y="16" width="180" height="108" rx="8" className="wd-screen" />
      <circle cx="120" cy="70" r="30" className="wd-line wd-dash" fill="none" />
      <circle cx="120" cy="70" r="30" className="wd-pulse wd-pulse-ring" fill="none" />
      {[0, 60, 120, 180, 240, 300].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return <circle key={deg} cx={120 + Math.cos(rad) * 30} cy={70 + Math.sin(rad) * 30} r="3.5" className="wd-node" />;
      })}
      <circle cx="150" cy="70" r="6" className="wd-hub" />
    </>
  );
}

const DIAGRAMS = { graph: Graph, lanes: Lanes, pipeline: Pipeline, stream: Stream, gesture: Gesture };

function WorkDiagram({ type, isShared = false }) {
  const Diagram = DIAGRAMS[type] ?? Graph;
  return (
    <svg
      className="work-diagram"
      style={isShared ? { viewTransitionName: "work-diagram" } : undefined}
      viewBox="0 0 240 140"
      aria-hidden="true"
      focusable="false"
    >
      <Diagram />
    </svg>
  );
}

export default WorkDiagram;
