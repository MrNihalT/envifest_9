import { useLayoutEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { SmoothScrollWrapper } from "./envi9/components/SmoothScrollWrapper";
import { ArcadePage, VibeInvitation, VibeLauncher } from "./envi9/components/VibeCenter";
import { LegoCornerDuel } from "./envi9/components/LegoCornerDuel";
import { JokerIntroLoader } from "./envi9/components/JokerIntroLoader";
import { HeroSection } from "./envi9/sections/HeroSection";
import { EventsSection, ScheduleTimeline } from "./envi9/sections/Programme";
import { FestivalInfo } from "./envi9/sections/FestivalInfo";
import "./envi9/styles/theme.css";
import "./envi9/styles/cinematic.css";
import "./envi9/styles/playground.css";
import "./envi9/styles/arcade-page.css";

export default function App() {
  const arcade = /^\/arcade(?:\/|$)/.test(location.pathname);
  return <MotionConfig reducedMotion="user">{arcade ? <ArcadePage/> : <FestivalPage/>}</MotionConfig>;
}

function FestivalPage() {
  const [heroReady, setHeroReady] = useState(false);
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
            <HeroSection reveal={heroReady} />
            <VibeInvitation />
            <EventsSection />
            <ScheduleTimeline />
            <FestivalInfo />
          </main>
          <LegoCornerDuel onPlay={() => location.assign("/arcade/")} />
          <VibeLauncher />
        </div>
        <JokerIntroLoader onReveal={setHeroReady} />
    </SmoothScrollWrapper>
  );
}
