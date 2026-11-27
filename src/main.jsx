import React, { lazy, Suspense } from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import "./index.css";
import { routerBasename } from "./utils/basePath";
import { loadWorkPage, preloadWhenIdle } from "./utils/preload";
import { LanguageProvider } from "./i18n/LanguageProvider";

import Layout from "./templates/Layout";
import Home from "./templates/Home";
import Projects from "./templates/Projects";
import NotFound from "./templates/NotFound";

// 文章內文較長，案例頁拆成獨立 chunk，首頁不必一起下載
const WorkPage = lazy(loadWorkPage);

// data router 才支援 <Link viewTransition>，換頁時用 View Transitions 交叉淡化
const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { index: true, element: <Home /> },
        {
          path: "work/:slug",
          element: (
            <Suspense fallback={<div className="page case case-loading" aria-busy="true" />}>
              <WorkPage />
            </Suspense>
          ),
        },
        { path: "projects", element: <Projects /> },
        { path: "*", element: <NotFound /> },
      ],
    },
  ],
  { basename: routerBasename },
);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <LanguageProvider>
      <RouterProvider router={router} />
    </LanguageProvider>
  </React.StrictMode>,
);

preloadWhenIdle();
