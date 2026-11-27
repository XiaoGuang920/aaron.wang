import WorkGrid from "./WorkGrid";
import { useLanguage } from "../i18n/LanguageProvider";
import { work } from "../content/work";

function Projects() {
  const { ui } = useLanguage();

  return (
    <section className="section page" aria-labelledby="projects-title">
      <div className="section-head">
        <p className="eyebrow">{ui("work.eyebrow")}</p>
        <h1 id="projects-title" className="section-title">
          {ui("projects.title")}
        </h1>
        <p className="section-lead">{ui("projects.lead")}</p>
      </div>
      <WorkGrid items={work} />
    </section>
  );
}

export default Projects;
