import { useLayoutEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { SmoothScrollWrapper } from "./envi9/components/SmoothScrollWrapper";
import { VibeCenter, VibeInvitation, VibeLauncher } from "./envi9/components/VibeCenter";
import { JokerIntroLoader } from "./envi9/components/JokerIntroLoader";
import { HeroSection } from "./envi9/sections/HeroSection";
import { EventsSection, ScheduleTimeline } from "./envi9/sections/Programme";
import { FestivalInfo } from "./envi9/sections/FestivalInfo";
import "./envi9/styles/theme.css";
import "./envi9/styles/cinematic.css";
import "./envi9/styles/playground.css";

export default function App() {
  const [heroReady, setHeroReady] = useState(false);
  const [playgroundOpen, setPlaygroundOpen] = useState(false);
  useLayoutEffect(() => {
    // Old bookmarks open the current programme instead of last year's registration.
    if (/^\/(events|arcade)(\/|$)/.test(location.pathname)) {
      history.replaceState(null, "", "/#events");
    } else if (location.pathname === "/schedule") {
      history.replaceState(null, "", "/#schedule");
    }
    if (location.hash === "#theme") history.replaceState(null, "", "/#events");
    const id = location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollWrapper>
        <div className="envi9" id="top">
          <a className="skip" href="#main">Skip to content</a>
          <main id="main" tabIndex={-1}>
            <HeroSection reveal={heroReady} onPlay={() => setPlaygroundOpen(true)} />
            <VibeInvitation onOpen={() => setPlaygroundOpen(true)} />
            <EventsSection />
            <ScheduleTimeline />
            <FestivalInfo />
          </main>
          <VibeLauncher onOpen={() => setPlaygroundOpen(true)} />
        </div>
        <JokerIntroLoader onReveal={setHeroReady} />
        <VibeCenter open={playgroundOpen} onClose={() => setPlaygroundOpen(false)} />
      </SmoothScrollWrapper>
    </MotionConfig>
  );
}
