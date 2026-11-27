// AW 標誌：節點連成的路徑寫出 A 與 W，A 的頂點（也是 W 的起點）是琥珀色的光。
// 與 public/favicon.svg 同一個造型；這裡用主題變數上色，深淺色都適用。
const NODES = [
  [4.5, 24.5],
  [14.3, 24.5],
  [19, 12.5],
  [23.7, 24.5],
  [28, 7.5],
];

function LogoMark({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <polyline
        points="4.5,24.5 9.5,7.5 14.3,24.5 19,12.5 23.7,24.5 28,7.5"
        fill="none"
        stroke="var(--signal)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="6.4" y1="18" x2="12.4" y2="18" stroke="var(--signal)" strokeWidth="1.6" strokeLinecap="round" />
      {NODES.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.7" fill="var(--text-muted)" />
      ))}
      <circle cx="9.5" cy="7.5" r="4.8" fill="var(--glow)" />
      <circle cx="9.5" cy="7.5" r="2.9" fill="var(--light)" />
    </svg>
  );
}

export default LogoMark;
