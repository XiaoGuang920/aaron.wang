import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";

import Hero from "./Hero";
import NowFocus from "./NowFocus";
import WorkGrid from "./WorkGrid";
import Timeline from "./Timeline";
import { Contact, Recognition, Stack, Talks } from "./MoreSections";
import { useLanguage } from "../i18n/LanguageProvider";
import { featuredWork, hasCompanyWork } from "../content/work";

import "../styles/Sections.css";

function Home() {
  const { ui } = useLanguage();

  return (
    <>
      <Hero />
      <NowFocus />

      <section className="section page" id="work" aria-labelledby="work-title">
        <div className="section-head">
          <p className="eyebrow">{ui("work.eyebrow")}</p>
          <h2 id="work-title" className="section-title">
            {ui("work.title")}
          </h2>
          <p className="section-lead">{ui(hasCompanyWork ? "work.lead" : "work.leadPersonal")}</p>
        </div>
        <WorkGrid items={featuredWork} />
        <div className="work-footer">
          <Link viewTransition to="/projects" className="btn">
            {ui("work.all")}
            <FontAwesomeIcon icon={faArrowRight} />
          </Link>
        </div>
      </section>

      <Timeline />
      <Talks />
      <Stack />
      <Recognition />
      <Contact />
    </>
  );
}

export default Home;
