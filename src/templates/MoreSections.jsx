import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRightArrowLeft,
  faArrowUpRightFromSquare,
  faChartLine,
  faComments,
  faDiagramProject,
  faEnvelope,
  faMagnifyingGlass,
  faRobot,
  faSitemap,
} from "@fortawesome/free-solid-svg-icons";
import { faGithub, faLinkedinIn } from "@fortawesome/free-brands-svg-icons";

import { useLanguage } from "../i18n/LanguageProvider";
import { profile } from "../content/profile";
import { recognition, stack, talks } from "../content/more";

// 只打包 stack 有用到的 icon（新增 icon 時要同步加進這裡）
const stackIcons = import.meta.glob(
  "../images/{python,aws,azure,gcp,php,laravel,mysql,elasticsearch,react,vue,typescript,databricks,spark,docker,mcp,jmeter,nodejs,dotnet,redis,rabbitmq}.svg",
  { eager: true, import: "default" },
);

// 沒有品牌 icon 的概念類項目
const stackGlyphs = {
  graph: faDiagramProject,
  tree: faSitemap,
  search: faMagnifyingGlass,
  swap: faArrowRightArrowLeft,
  chart: faChartLine,
  chat: faComments,
  robot: faRobot,
};

function StackIcon({ item }) {
  const src = item.icon ? stackIcons[`../images/${item.icon}`] : null;
  if (src && item.mono) {
    // 單色品牌 icon 用 mask 上色，深淺主題都看得到
    return <span className="stack-icon stack-mask" style={{ maskImage: `url("${src}")` }} aria-hidden="true" />;
  }
  if (src) return <img className="stack-icon" src={src} alt="" width="18" height="18" />;
  if (item.glyph) return <FontAwesomeIcon icon={stackGlyphs[item.glyph]} className="stack-icon stack-glyph" />;
  return <span className="stack-dot" aria-hidden="true" />;
}

function SectionHead({ id, eyebrow, title }) {
  return (
    <div className="section-head">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} className="section-title">
        {title}
      </h2>
    </div>
  );
}

export function Talks() {
  const { t, ui } = useLanguage();

  return (
    <section className="section page" id="talks" aria-labelledby="talks-title">
      <SectionHead id="talks-title" eyebrow={ui("talks.eyebrow")} title={ui("talks.title")} />
      <ul className="talk-list">
        {talks.map((talk, index) => {
          const content = (
            <>
              <span className="talk-meta mono">
                {talk.year} · {t(talk.kind)}
              </span>
              <span className="talk-title">
                {t(talk.title)}
                {talk.link ? <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="talk-ext" /> : null}
              </span>
              <span className="talk-body">{t(talk.body)}</span>
            </>
          );
          return (
            <li key={talk.id} className="talk">
              {talk.link ? (
                <a href={talk.link} target="_blank" rel="noreferrer" className="talk-inner is-link">
                  {content}
                  <span className="visually-hidden">{ui("a11y.newTab")}</span>
                </a>
              ) : (
                <div className="talk-inner">{content}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Stack() {
  const { t, ui } = useLanguage();

  return (
    <section className="section page" id="stack" aria-labelledby="stack-title">
      <SectionHead id="stack-title" eyebrow={ui("stack.eyebrow")} title={ui("stack.title")} />
      <div className="stack-grid">
        {stack.map((group, index) => (
          <div key={group.id} className="stack-group">
            <h3 className="stack-title mono">{t(group.title)}</h3>
            <ul className="stack-items">
              {group.items.map((item) => (
                <li key={item.name} className="stack-item">
                  <StackIcon item={item} />
                  {item.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Recognition() {
  const { t, ui } = useLanguage();

  return (
    <section className="section page" id="recognition" aria-labelledby="rec-title">
      <SectionHead id="rec-title" eyebrow={ui("rec.eyebrow")} title={ui("rec.title")} />
      <ul className="rec-list">
        {recognition.map((item) => (
          <li key={item.title.en} className="rec-item">
            <span className="rec-year mono">{item.year}</span>
            <span className="rec-title">{t(item.title)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Contact() {
  const { ui } = useLanguage();

  return (
    <section className="section page contact" id="contact" aria-labelledby="contact-title">
      <div className="contact-inner">
        <p className="eyebrow">{ui("contact.eyebrow")}</p>
        <h2 id="contact-title" className="contact-title">
          {ui("contact.title")}
        </h2>
        <div className="contact-actions">
          <a href={`mailto:${profile.email}`} className="btn btn-primary">
            <FontAwesomeIcon icon={faEnvelope} />
            {ui("contact.email")}
          </a>
          <a href={profile.github} className="btn" target="_blank" rel="noreferrer">
            <FontAwesomeIcon icon={faGithub} />
            GitHub
            <span className="visually-hidden">{ui("a11y.newTab")}</span>
          </a>
          <a href={profile.linkedin} className="btn" target="_blank" rel="noreferrer">
            <FontAwesomeIcon icon={faLinkedinIn} />
            LinkedIn
            <span className="visually-hidden">{ui("a11y.newTab")}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
