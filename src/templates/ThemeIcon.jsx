import { useId } from "react";

// 主題按鈕的圖示：太陽、月亮與「跟隨系統」的半圓是同一組圖形，
// 切換時光芒收起、月牙的缺口滑進來、半圓的遮罩推過去。
function ThemeIcon({ theme }) {
  const id = useId();
  const maskId = `theme-mask-${id}`;
  const rays = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <svg className={`theme-icon is-${theme}`} viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <mask id={maskId}>
        <rect width="24" height="24" fill="#fff" />
        <circle className="ti-cut" cx="17.5" cy="7.5" r="6" fill="#000" />
        <rect className="ti-half" x="12" y="0" width="12" height="24" fill="#000" />
      </mask>
      <circle className="ti-ring" cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle className="ti-core" cx="12" cy="12" r="5" fill="currentColor" mask={`url(#${maskId})`} />
      <g className="ti-rays" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        {rays.map((angle) => (
          <line key={angle} x1="12" y1="2.2" x2="12" y2="4.2" transform={`rotate(${angle} 12 12)`} />
        ))}
      </g>
    </svg>
  );
}

export default ThemeIcon;
