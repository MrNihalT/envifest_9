import { lazy, Suspense, useLayoutEffect } from "react";
import { MotionConfig } from "motion/react";
import { SmoothScrollWrapper } from "./envi9/components/SmoothScrollWrapper";
import { JokerIntroLoader } from "./envi9/components/JokerIntroLoader";
import { StoryExperience } from "./envi9/sections/StoryExperience";
import { ScheduleTimeline } from "./envi9/sections/Programme";
import { FestivalInfo } from "./envi9/sections/FestivalInfo";
import { SiteHeader } from "./envi9/components/SiteHeader";
import "./envi9/styles/theme.css";
import "./envi9/styles/cinematic.css";
import "./envi9/styles/arkham.css";
import "./envi9/styles/navigation.css";

// Standalone ARKHAM comic edition. It loads its own fonts and styles only under /comic.
const AsylumComic = lazy(() => import("./envi9/comic/asylum/AsylumComic").then(module => ({ default: module.AsylumComic })));
const isComic = /^\/comic(\/|$)/.test(location.pathname);

export default function App() {
  if (isComic) return <MotionConfig reducedMotion="user"><SmoothScrollWrapper>
    <Suspense fallback={<div style={{ minHeight: "100svh", background: "#100d13" }} />}><AsylumComic /></Suspense>
  </SmoothScrollWrapper></MotionConfig>;
  return <MotionConfig reducedMotion="user"><FestivalPage/></MotionConfig>;
}

function FestivalPage() {
  useLayoutEffect(() => {
    // Old bookmarks open the current programme instead of last year's registration.
    if (/^\/events(\/|$)/.test(location.pathname)) {
      history.replaceState(null, "", "/#hall");
    } else if (location.pathname === "/schedule") {
      history.replaceState(null, "", "/#schedule");
    }
    if (location.hash === "#theme" || location.hash === "#events") history.replaceState(null, "", "/#hall");
    const id = location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <SmoothScrollWrapper>
        <div className="envi9" id="top">
          <a className="skip" href="#main">Skip to content</a>
          <SiteHeader />
          <main id="main" tabIndex={-1}>
            <StoryExperience />
            <ScheduleTimeline />
            <FestivalInfo />
          </main>
        </div>
        <JokerIntroLoader onReveal={() => {}} />
    </SmoothScrollWrapper>
  );
}
