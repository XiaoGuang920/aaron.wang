import { Link } from "react-router-dom";

import LogoMark from "./LogoMark";
import { useLanguage } from "../i18n/LanguageProvider";

import "../styles/NotFound.css";

function NotFound() {
  const { ui } = useLanguage();

  return (
    <section className="page not-found" aria-labelledby="nf-title">
      <div className="not-found-mark" aria-hidden="true">
        <LogoMark size={72} />
      </div>
      <p className="eyebrow">404</p>
      <h1 id="nf-title" className="section-title">
        {ui("404.title")}
      </h1>
      <p className="section-lead">{ui("404.lead")}</p>
      <Link viewTransition to="/" className="btn btn-primary">
        {ui("404.home")}
      </Link>
    </section>
  );
}

export default NotFound;
