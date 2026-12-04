import { lazy, Suspense, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Volume2, VolumeX } from "lucide-react";
import { useStorySound } from "../components/StorySound";
import { events } from "../data/events";
import { EventQRModal } from "../components/EventQRModal";
import type { Envi9Event } from "../data/types";

gsap.registerPlugin(ScrollTrigger);
const AsylumScene = lazy(() => import("../components/AsylumScene").then(module => ({ default: module.AsylumScene })));
const galleryEvents = events as Envi9Event[];
type HallView = "left" | "ahead" | "right";

export function StoryExperience() {
  const root = useRef<HTMLDivElement>(null);
  const [hallView, setHallView] = useState<HallView>("ahead");
  const [hallPoster, setHallPoster] = useState(1);
  const [selectedEvent, selectEvent] = useState<Envi9Event | null>(null);
  const [showHallGuide, setShowHallGuide] = useState(true);
  const sound = useStorySound();
  const currentPoster = galleryEvents[hallPoster];
  const chooseWall = (view: HallView) => {
    setHallView(view);
    // The 3D scene owns the active file while scrolling. Static fallback
    // needs an explicit first file because its scroll camera is disabled.
    if (view !== "ahead" && matchMedia("(prefers-reduced-motion: reduce)").matches) setHallPoster(view === "right" ? 2 : 1);
  };

  useEffect(() => {
    const hall = root.current?.querySelector<HTMLElement>("#hall");
    if (!hall) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(entries => {
      if (!entries[0]?.isIntersecting) return;
      observer.disconnect();
      timer = setTimeout(() => setShowHallGuide(false), 3000);
    }, { rootMargin: "0px 0px -35% 0px" });
    observer.observe(hall);
    return () => { observer.disconnect(); if (timer) clearTimeout(timer); };
  }, []);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".asylum-step-copy, .arkham-scroll-reveal").forEach(element => {
        gsap.from(element, { y: 36, opacity: 0, duration: .75, ease: "power2.out", scrollTrigger: { trigger: element, start: "top 82%", once: true } });
      });
    });
    return () => media.revert();
  }, { scope: root });

  return <div className="arkham-story" ref={root}>
    <div className="asylum-journey">
      <div className="asylum-stage"><Suspense fallback={<div className="asylum-world asylum-world-fallback" aria-hidden="true"/>}><AsylumScene hallView={hallView} hallPoster={hallPoster} onViewChange={chooseWall} onPosterChange={setHallPoster} onPosterSelect={selectEvent} onWalk={sound.walk}/></Suspense></div>
      <div className="asylum-steps">
        <section className="asylum-step asylum-step-arrival" aria-labelledby="arkham-title">
          <div className="wrap asylum-step-frame">
            <div className="arkham-header-spacer" aria-hidden="true"/>
            <div className="asylum-hero-layout"><div className="asylum-step-copy asylum-hero-copy"><p className="arkham-overline"><span className="live-indicator"/> TRANSMISSION 09 / THE JOKER HAS THE KEYS</p><h1 id="arkham-title">Enter<br/><em>Arkham.</em></h1><p className="arkham-hero-lead">A different kind of madness is coming to Devagiri.</p><p className="arkham-hero-body">ENVI 9 is the techfest of the Department of Computer Science. Follow the Joker through an asylum of ideas, challenges and surprises.</p><div className="arkham-hero-actions"><a className="arkham-button" href="#hall">Explore the event wing</a><a className="arkham-text-link" href="#event-files">All seven events</a><a className="arkham-text-link" href="#schedule">View two-day schedule</a></div></div></div>
            <div className="arkham-hero-bottom"><span>ENVI NINE / THE GATES ARE OPEN</span><a href="#gate">SCROLL TO APPROACH <span aria-hidden="true">↓</span></a><button type="button" className="sound-toggle" onClick={sound.toggle} aria-pressed={sound.enabled} aria-label={!sound.enabled ? "Turn site sound on" : sound.active ? "Turn site sound off" : "Tap to start site sound"}>{sound.enabled ? <Volume2 size={17}/> : <VolumeX size={17}/>} {sound.active ? "SOUND ON" : sound.enabled ? "TAP FOR SOUND" : "SOUND OFF"}</button></div>
          </div>
        </section>
        <section id="gate" className="asylum-step asylum-step-gate" aria-label="Approach the asylum gates"/>
        <section id="threshold" className="asylum-step asylum-step-threshold" aria-label="Through the doors"/>
        <section id="hall" className="asylum-step asylum-step-hall" data-view={hallView} aria-label="Explore the event wing">
          <div className="wrap hall-gallery-frame">
            <div className="hall-topbar"><div className="hall-topbar-meta"><span>03 / THE EVENT WING</span><button type="button" className="sound-toggle hall-sound-toggle" onClick={sound.toggle} aria-pressed={sound.enabled} aria-label={!sound.enabled ? "Turn site sound on" : sound.active ? "Turn site sound off" : "Tap to start site sound"}>{sound.enabled ? <Volume2 size={17}/> : <VolumeX size={17}/>} {sound.active ? "SOUND ON" : sound.enabled ? "TAP FOR SOUND" : "SOUND OFF"}</button></div><div className="hall-view-controls" role="group" aria-label="Choose a view of the event wing">
              <button type="button" aria-label="View left wall events" aria-pressed={hallView === "left"} onClick={() => chooseWall("left")}>Left wall</button>
              <button type="button" aria-label="View Hackathon ahead" aria-pressed={hallView === "ahead"} onClick={() => chooseWall("ahead")}>Look ahead</button>
              <button type="button" aria-label="View right wall events" aria-pressed={hallView === "right"} onClick={() => chooseWall("right")}>Right wall</button>
            </div>
            <div className="hall-touch-hint" role="note" hidden={!showHallGuide}><strong>How to explore</strong><span>Tap a wall or swipe left and right to turn.</span><span>Swipe up to walk between posters. Tap a poster for details.</span></div></div>
            <span className="hall-key-hint" aria-hidden="true">← Left wall · Right wall →</span>
            <div className="hall-navigation" aria-live="polite">
              <button type="button" className="hall-current-event" onClick={() => selectEvent(hallView === "ahead" ? galleryEvents[0] : currentPoster)}><span>FILE {String((hallView === "ahead" ? 0 : hallPoster) + 1).padStart(2,"0")} / {hallView === "ahead" ? "MAIN HALL" : `${hallView.toUpperCase()} WALL`}</span><strong>{hallView === "ahead" ? galleryEvents[0].title : currentPoster.title}</strong><span>View details ↗</span></button>
              <span className="hall-scroll-hint">{hallView === "ahead" ? "Continue to the schedule and event list ↓" : hallPoster >= 5 ? "Scroll forward to Hackathon ↓" : "Scroll to the next wall poster ↓"}</span>
              <div className="hall-quick-links"><a className="hall-directory-link" href="#event-files">All events ↗</a><a className="hall-schedule-link" href="#schedule">Schedule ↗</a></div>
            </div>
          </div>
        </section>
      </div>
    </div>
    <EventQRModal event={selectedEvent} onClose={() => selectEvent(null)}/>

  </div>;
}
