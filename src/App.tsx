import { useLayoutEffect } from "react";
import { MotionConfig } from "motion/react";
import { SmoothScrollWrapper } from "./envi9/components/SmoothScrollWrapper";
import { JokerIntroLoader } from "./envi9/components/JokerIntroLoader";
import { StoryExperience } from "./envi9/sections/StoryExperience";
import { EventsSection, ScheduleTimeline } from "./envi9/sections/Programme";
import { FestivalInfo } from "./envi9/sections/FestivalInfo";
import "./envi9/styles/theme.css";
import "./envi9/styles/cinematic.css";
import "./envi9/styles/arkham.css";

export default function App() {
  return <MotionConfig reducedMotion="user"><FestivalPage/></MotionConfig>;
}

function FestivalPage() {
  useLayoutEffect(() => {
    // Old bookmarks open the current programme instead of last year's registration.
    if (/^\/events(\/|$)/.test(location.pathname)) {
      history.replaceState(null, "", "/#events");
    } else if (location.pathname === "/schedule") {
      history.replaceState(null, "", "/#schedule");
    }
    if (location.hash === "#theme") history.replaceState(null, "", "/#events");
    const id = location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <SmoothScrollWrapper>
        <div className="envi9" id="top">
          <a className="skip" href="#main">Skip to content</a>
          <main id="main" tabIndex={-1}>
            <StoryExperience />
            <EventsSection />
            <ScheduleTimeline />
            <FestivalInfo />
          </main>
        </div>
        <JokerIntroLoader onReveal={() => {}} />
    </SmoothScrollWrapper>
  );
}
