import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";

import WorkDiagram from "./WorkDiagram";
import { isPlainClick } from "../utils/plainClick";
import { loadWorkPage } from "../utils/preload";
import { useLanguage } from "../i18n/LanguageProvider";

import "../styles/Work.css";

export function WorkCard({ item, index = 0, size = "" }) {
  const { t, ui } = useLanguage();

  // 點下的那張卡片才命名。畫面外的元素也會被轉場抓到，不能每張都掛著名稱
  const onClick = (event) => {
    if (!isPlainClick(event)) return;
    event.currentTarget.querySelector(".work-diagram").style.viewTransitionName = "work-diagram";
  };

  return (
    <li className={`work-card ${size ? `is-${size}` : ""}`}>
      <Link
        viewTransition
        to={`/work/${item.slug}`}
        state={{ from: "card" }}
        className="work-link"
        onClick={onClick}
        onPointerEnter={loadWorkPage}
        onFocus={loadWorkPage}
      >
        <div className="work-visual">
          <WorkDiagram type={item.diagram} />
        </div>
        <div className="work-body">
          <p className="work-meta mono">
            <span>{item.year}</span>
            <span aria-hidden="true">·</span>
            <span>{t(item.org)}</span>
          </p>
          <h3 className="work-title">{t(item.title)}</h3>
          <p className="work-summary">{t(item.summary)}</p>
          <ul className="work-tags">
            {item.tags.map((tag) => (
              <li key={tag} className="chip">
                {tag}
              </li>
            ))}
          </ul>
          <span className="work-more">
            {ui("work.read")}
            <FontAwesomeIcon icon={faArrowRight} />
          </span>
        </div>
      </Link>
    </li>
  );
}

// bento：讓總格數剛好填滿三欄。
// 張數是 3 的倍數 → 第一張佔 2×2；否則第一張（必要時加最後一張）橫跨兩欄。
const sizeOf = (index, count) => {
  const remainder = count % 3;
  if (remainder === 0) return index === 0 ? "feature" : "";
  if (index === 0) return "wide";
  if (remainder === 1 && index === count - 1) return "wide";
  return "";
};

function WorkGrid({ items }) {
  return (
    <ul className="work-grid">
      {items.map((item, index) => (
        <WorkCard key={item.slug} item={item} index={index} size={sizeOf(index, items.length)} />
      ))}
    </ul>
  );
}

export default WorkGrid;
