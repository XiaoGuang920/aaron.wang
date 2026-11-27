import { useLanguage } from "../i18n/LanguageProvider";
import { experience } from "../content/experience";

import "../styles/Timeline.css";

const formatMonth = (value) => value.replace("-", ".");

function Timeline() {
  const { t, ui } = useLanguage();

  return (
    <section className="section page" id="experience" aria-labelledby="exp-title">
      <div className="section-head">
        <p className="eyebrow">{ui("exp.eyebrow")}</p>
        <h2 id="exp-title" className="section-title">
          {ui("exp.title")}
        </h2>
        <p className="section-lead">{ui("exp.lead")}</p>
      </div>

      <ol className="timeline">
        {experience.map((job, index) => (
          <li key={job.id} className={`timeline-item ${index === 0 ? "is-current" : ""} ${job.kind === "edu" ? "is-edu" : ""}`}>
            <div className="timeline-when mono">
              <span>
                {formatMonth(job.start)} — {job.end ? formatMonth(job.end) : ui("exp.present")}
              </span>
              <span className="timeline-stage">{t(job.stage)}</span>
            </div>
            <span className="timeline-node" aria-hidden="true" />
            <div className="timeline-body">
              <h3 className="timeline-title">
                {t(job.title)}
                <span className="timeline-company">{t(job.company)}</span>
              </h3>
              <p className="timeline-note">{t(job.note)}</p>
              <ul className="timeline-points">
                {t(job.points).map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default Timeline;
