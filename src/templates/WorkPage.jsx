import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams, useViewTransitionState } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faArrowRight, faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";

import NotFound from "./NotFound";
import WorkDiagram from "./WorkDiagram";
import ArticleChart from "./ArticleChart";
import { useLanguage } from "../i18n/LanguageProvider";
import { findWork, work } from "../content/work";
import { findArticle } from "../content/articles";
import { withBasePath } from "../utils/basePath";

import "../styles/Work.css";

const textOf = (block) => [block.text, block.caption, ...(block.items ?? []).flat()].filter(Boolean).join(" ");

// 中文約每分鐘 450 字，英文約 230 字
const readingMinutes = (blocks, lang) => {
  const text = blocks.map(textOf).join(" ");
  const units = lang === "zh" ? text.replace(/\s/g, "").length / 450 : text.split(/\s+/).length / 230;
  return Math.max(1, Math.round(units));
};

// 捲動時標出目錄中目前讀到的小標
function useActiveHeading(ids) {
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    // 換到另一篇案例時元件不會重掛，先回到第一個小標，避免沿用上一篇的位置
    setActive(ids[0]);
    const targets = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!targets.length) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -65% 0px" },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

function Block({ block, id, item }) {
  switch (block.type) {
    case "h":
      return <h2 id={id}>{block.text}</h2>;
    case "list":
      return (
        <ul>
          {block.items.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      );
    case "steps":
      return (
        <ol className="article-steps">
          {block.items.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      );
    case "note":
      return <p className="article-note">{block.text}</p>;
    case "stats":
      return (
        <dl className="article-stats">
          {block.items.map(([value, label]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      );
    case "figure":
      if (block.src === "image" && !item.image) return null;
      return (
        <figure className={`article-figure is-${block.src}`}>
          {block.src === "image" ? (
            <img src={withBasePath(`/images/${item.image}`)} alt="" loading="lazy" />
          ) : (
            <WorkDiagram type={item.diagram} />
          )}
          <figcaption>{block.caption}</figcaption>
        </figure>
      );
    case "chart":
      return <ArticleChart name={block.name} caption={block.caption} />;
    default:
      return <p>{block.text}</p>;
  }
}

function WorkPage() {
  const { slug } = useParams();
  const { lang, t, ui } = useLanguage();
  const item = findWork(slug);
  // 從圖譜或卡片點進來時，各接續一個元素；上下篇與返回只做整頁淡化
  const { state } = useLocation();
  const sharedFrom = useViewTransitionState(`/work/${slug}`) ? state?.from : null;
  const blocks = useMemo(() => t(findArticle(slug)) ?? [], [slug, t]);

  // 小標的 id 只依順序編號，切換語言時目錄位置不變
  const headings = useMemo(
    () =>
      blocks.flatMap((block, index) => (block.type === "h" ? [{ id: `s-${index}`, text: block.text }] : [])),
    [blocks],
  );
  const headingIds = useMemo(() => headings.map((heading) => heading.id), [headings]);
  const active = useActiveHeading(headingIds);

  useEffect(() => {
    if (item) document.title = `${t(item.title)} · Aaron Wang`;
    return () => {
      document.title = "Aaron Wang 王仁哲";
    };
  }, [item, t]);

  if (!item) return <NotFound />;

  const index = work.indexOf(item);
  const prev = work[(index - 1 + work.length) % work.length];
  const next = work[(index + 1) % work.length];

  return (
    <article className="page case" aria-labelledby="case-title">
      <Link viewTransition to={{ pathname: "/", hash: "#work" }} className="case-back">
        <FontAwesomeIcon icon={faArrowLeft} />
        {ui("work.back")}
      </Link>

      <header className="case-head">
        <p className="eyebrow">
          {/* 從首頁圖譜點進來時，節點的光會停在這裡；只在換頁時命名，不影響主題切換 */}
          <span
            className="case-light"
            style={sharedFrom === "graph" ? { viewTransitionName: "work-light" } : undefined}
            aria-hidden="true"
          />
          {item.year} · {t(item.org)}
        </p>
        <h1 id="case-title" className="case-title">
          {t(item.title)}
        </h1>
        <p className="case-summary">{t(item.summary)}</p>
        <p className="case-readtime">{ui("work.readtime").replace("{n}", readingMinutes(blocks, lang))}</p>
      </header>

      {/* key：換到另一篇時示意圖重播一次 */}
      <div key={slug} className="case-visual" aria-hidden="true">
        <WorkDiagram type={item.diagram} isShared={sharedFrom === "card"} />
      </div>

      <div className="case-layout">
        <aside className="case-meta" aria-label={ui("work.details")}>
          <dl>
            <div>
              <dt>{ui("work.meta.year")}</dt>
              <dd>{item.year}</dd>
            </div>
            <div>
              <dt>{ui("work.meta.org")}</dt>
              <dd>{t(item.org)}</dd>
            </div>
            <div>
              <dt>{ui("work.meta.role")}</dt>
              <dd>{t(item.role)}</dd>
            </div>
            <div className="case-meta-wide">
              <dt>{ui("work.meta.stack")}</dt>
              <dd>
                <ul className="work-tags">
                  {item.tags.map((tag) => (
                    <li key={tag} className="chip">
                      {tag}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            {item.links?.length ? (
              <div className="case-meta-wide">
                <dt>{ui("work.meta.links")}</dt>
                <dd>
                  <ul className="case-links">
                    {item.links.map((link) => (
                      <li key={link.href}>
                        <a href={link.href} target="_blank" rel="noreferrer" className="link-underline">
                          {link.label.startsWith("work.") ? ui(link.label) : link.label}
                          <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                          <span className="visually-hidden">{ui("a11y.newTab")}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ) : null}
          </dl>
        </aside>

        <div className="article">
          {blocks.map((block, blockIndex) => (
            <Block key={`${lang}-${blockIndex}`} block={block} id={`s-${blockIndex}`} item={item} />
          ))}
        </div>

        {headings.length ? (
          <nav className="case-toc" aria-label={ui("work.toc")}>
            <p className="case-toc-title mono">{ui("work.toc")}</p>
            <ol>
              {headings.map((heading) => (
                <li key={heading.id}>
                  <a
                    href={`#${heading.id}`}
                    aria-current={active === heading.id ? "location" : undefined}
                    className={active === heading.id ? "is-active" : undefined}
                  >
                    {heading.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
      </div>

      <nav className="case-pager" aria-label={`${ui("work.prev")} / ${ui("work.next")}`}>
        <Link viewTransition to={`/work/${prev.slug}`} className="case-pager-link">
          <span className="mono">
            <FontAwesomeIcon icon={faArrowLeft} /> {ui("work.prev")}
          </span>
          <strong>{t(prev.title)}</strong>
        </Link>
        <Link viewTransition to={`/work/${next.slug}`} className="case-pager-link is-next">
          <span className="mono">
            {ui("work.next")} <FontAwesomeIcon icon={faArrowRight} />
          </span>
          <strong>{t(next.title)}</strong>
        </Link>
      </nav>
    </article>
  );
}

export default WorkPage;
