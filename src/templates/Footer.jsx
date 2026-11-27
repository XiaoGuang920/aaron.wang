import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEnvelope } from "@fortawesome/free-solid-svg-icons";
import { faLinkedinIn, faGithub } from "@fortawesome/free-brands-svg-icons";

import LogoMark from "./LogoMark";
import { useLanguage } from "../i18n/LanguageProvider";
import { profile } from "../content/profile";

import "../styles/Footer.css";

function Footer() {
  const { ui } = useLanguage();

  const links = [
    { href: `mailto:${profile.email}`, icon: faEnvelope, label: "Email" },
    { href: profile.github, icon: faGithub, label: "GitHub" },
    { href: profile.linkedin, icon: faLinkedinIn, label: "LinkedIn" },
  ];

  return (
    <footer className="site-footer">
      <div className="page site-footer-inner">
        <p className="site-footer-made">
          <LogoMark size={20} />
          <span>© {new Date().getFullYear()} Aaron Wang · {ui("footer.made")}</span>
        </p>
        <ul className="site-footer-links">
          {links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className="icon-btn"
                aria-label={link.label}
                {...(link.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                <FontAwesomeIcon icon={link.icon} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}

export default Footer;
