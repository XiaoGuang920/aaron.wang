import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import "../styles/Header.css";

import logo from "../images/logo.png";

const HeaderScene = lazy(() => import("./HeaderScene"));

function Header() {
  const navigate = useNavigate();
  const cursorRef = useRef({ x: 0, y: 0 });
  const [showScene, setShowScene] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const connection = navigator.connection;
    const saveData = Boolean(connection?.saveData);

    if (prefersReducedMotion || saveData) {
      return undefined;
    }

    const activate = () => setShowScene(true);
    const idleId =
      "requestIdleCallback" in window
        ? window.requestIdleCallback(activate, { timeout: 900 })
        : window.setTimeout(activate, 250);

    return () => {
      if ("cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      } else {
        window.clearTimeout(idleId);
      }
    };
  }, []);

  const navigateTo = (path) => {
    navigate(path);
  };

  const openResume = () => {
    const resume_href =
      "https://drive.google.com/file/d/1Xr9zRB7Ts6IJDL2_L-ntQvdlJedMS7vV/view?usp=sharing";
    window.open(resume_href);
  };

  const handlePointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    cursorRef.current = {
      x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((event.clientY - rect.top) / rect.height - 0.5) * -2,
    };
  };

  const resetPointer = () => {
    cursorRef.current = { x: 0, y: 0 };
  };

  return (
    <header
      id="header"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
    >
      {showScene ? (
        <Suspense fallback={<div className="header-scene-fallback" aria-hidden />}>
          <HeaderScene cursorRef={cursorRef} />
        </Suspense>
      ) : (
        <div className="header-scene-fallback" aria-hidden />
      )}
      <div className="header-noise" />
      <div className="header-content">
        <button className="brand" type="button" onClick={() => navigateTo("/")}>
          <img src={logo} className="logo" alt="Aaron Wang logo" />
        </button>
        <nav className="link" aria-label="Primary">
          <button type="button" onClick={() => navigateTo("/")}>
            About Me
          </button>
          <button type="button" onClick={() => navigateTo("/projects")}>
            Projects
          </button>
          <button type="button" onClick={openResume}>
            Resume
          </button>
        </nav>
      </div>
    </header>
  );
}

export default Header;
