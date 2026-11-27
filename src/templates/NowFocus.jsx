import { useLanguage } from "../i18n/LanguageProvider";
import { focus } from "../content/profile";

function NowFocus() {
  const { t, ui } = useLanguage();

  return (
    <section className="section page" id="now" aria-labelledby="now-title">
      <div className="section-head">
        <p className="eyebrow">{ui("now.eyebrow")}</p>
        <h2 id="now-title" className="section-title">
          {ui("now.title")}
        </h2>
        <p className="section-lead">{ui("now.lead")}</p>
      </div>

      <ol className="focus-list">
        {focus.map((item, index) => (
          <li key={item.id} className="focus-item">
            <span className="focus-index mono" aria-hidden="true">
              0{index + 1}
            </span>
            <h3 className="focus-title">
              {t(item.title)}
              {item.research ? <span className="chip focus-chip">{ui("now.research")}</span> : null}
            </h3>
            <p className="focus-body">{t(item.body)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default NowFocus;
