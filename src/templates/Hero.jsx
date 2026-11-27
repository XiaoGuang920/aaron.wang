import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowDown } from "@fortawesome/free-solid-svg-icons";
import { faGithub } from "@fortawesome/free-brands-svg-icons";

import LightGraph from "./LightGraph";
import HeroGraph from "./HeroGraph";
import HeroFacts from "./HeroFacts";
import { useLanguage } from "../i18n/LanguageProvider";
import { profile } from "../content/profile";

import "../styles/Hero.css";

// 進場動畫每次造訪只跑一次：回到首頁時直接顯示完成的樣子，不再整頁淡入
let hasEntered = false;

function Hero() {
  const heroRef = useRef(null);
  const { t, ui } = useLanguage();
  const [enter] = useState(() => !hasEntered);

  useEffect(() => {
    hasEntered = true;
  }, []);

  return (
    <section className={`hero ${enter ? "" : "is-entered"}`} ref={heroRef} aria-labelledby="hero-name">
      <LightGraph targetRef={heroRef} />
      <div className="page hero-inner">
        <div className="hero-text">
          <p className="eyebrow hero-in" style={{ "--i": 0 }}>
            <span className="hero-dot" aria-hidden="true" />
            {t(profile.org)}
          </p>

          <h1 id="hero-name" className="hero-name hero-in" style={{ "--i": 1 }}>
            {t(profile.name)}
            <span className="hero-alt">{t(profile.altName)}</span>
          </h1>

          <p className="hero-role mono hero-in" style={{ "--i": 2 }}>
            {t(profile.role)}
          </p>

          <p className="hero-intro hero-in" style={{ "--i": 3 }}>
            {t(profile.intro)}
          </p>

          <p className="motto hero-in" style={{ "--i": 4 }} lang="en">
            <span className="visually-hidden">{ui("hero.motto.label")}: </span>
            <del>Write</del> <ins>Guide</ins> the code, change the world.
          </p>

          <div className="hero-cta hero-in" style={{ "--i": 5 }}>
            <Link to={{ pathname: "/", hash: "#work" }} className="btn btn-primary">
              {ui("hero.cta.work")}
              <FontAwesomeIcon icon={faArrowDown} />
            </Link>
            <a href={profile.github} className="btn" target="_blank" rel="noreferrer">
              <FontAwesomeIcon icon={faGithub} />
              GitHub
              <span className="visually-hidden">{ui("a11y.newTab")}</span>
            </a>
          </div>
        </div>

        <div className="hero-visual hero-in" style={{ "--i": 3 }}>
          <HeroGraph />
        </div>

        <HeroFacts style={{ "--i": 6 }} countUp={enter} />
      </div>
    </section>
  );
}

export default Hero;
