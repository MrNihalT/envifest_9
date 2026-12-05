import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, CalendarDays, LayoutGrid, Volume2, VolumeX } from "lucide-react";
import { useStorySound } from "../components/StorySound";
import { events } from "../data/events";
import { EventQRModal } from "../components/EventQRModal";
import type { Envi9Event } from "../data/types";

gsap.registerPlugin(ScrollTrigger);
const AsylumScene = lazy(() => import("../components/AsylumScene").then(module => ({ default: module.AsylumScene })));
const galleryEvents = events as Envi9Event[];
type HallView = "left" | "ahead" | "right";
const hallViews = [
  { view: "left", label: "Left wall", Icon: ArrowLeft, key: "ArrowLeft" },
  { view: "ahead", label: "Ahead", Icon: ArrowUp, key: "ArrowUp" },
  { view: "right", label: "Right wall", Icon: ArrowRight, key: "ArrowRight" },
] as const;

export function StoryExperience() {
  const root = useRef<HTMLDivElement>(null);
  const [hallView, setHallView] = useState<HallView>("ahead");
  const [hallPoster, setHallPoster] = useState(1);
  const [selectedEvent, selectEvent] = useState<Envi9Event | null>(null);
  const [showHallGuide, setShowHallGuide] = useState(true);
  const sound = useStorySound();
  const firstOnWall = hallView === "left" ? 1 : 2;
  const currentIndex = hallView === "ahead" ? 0 : hallPoster % 2 === firstOnWall % 2 ? hallPoster : firstOnWall;
  const currentEvent = galleryEvents[currentIndex];

  function navigateHall(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const control = hallViews.find(item => item.key === event.key);
    if (!control) return;
    event.preventDefault();
    setHallView(control.view);
    event.currentTarget.querySelector<HTMLButtonElement>(`button[value="${control.view}"]`)?.focus({ preventScroll: true });
  }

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
      <div className="asylum-stage"><Suspense fallback={<div className="asylum-world asylum-world-fallback" aria-hidden="true"/>}><AsylumScene hallView={hallView} hallPoster={currentIndex} onViewChange={setHallView} onPosterChange={setHallPoster} onPosterSelect={selectEvent} onWalk={sound.walk}/></Suspense></div>
      <div className="asylum-steps">
        <section className="asylum-step asylum-step-arrival" aria-labelledby="arkham-title">
          <div className="wrap asylum-step-frame">
            <div className="arkham-header-spacer" aria-hidden="true"/>
            <div className="asylum-hero-layout"><div className="asylum-step-copy asylum-hero-copy"><h1 id="arkham-title">Enter<br/><em>Arkham.</em></h1><p className="arkham-hero-lead">A different kind of madness is coming to Devagiri.</p><div className="arkham-hero-actions"><a className="arkham-text-link" href="#event-files">All seven events</a></div></div></div>
            <div className="arkham-hero-bottom"><span>ENVI NINE / THE GATES ARE OPEN</span><button type="button" className="sound-toggle" onClick={sound.toggle} aria-pressed={sound.active} aria-label={!sound.enabled ? "Turn site sound on" : sound.active ? "Turn site sound off" : "Tap to start site sound"}>{sound.active ? <Volume2 size={21}/> : <VolumeX size={21}/>}</button></div>
          </div>
        </section>
        <section id="gate" className="asylum-step asylum-step-gate" aria-label="Approach the asylum gates"/>
        <section id="threshold" className="asylum-step asylum-step-threshold" aria-label="Through the doors"/>
        <section id="hall" className="asylum-step asylum-step-hall" data-view={hallView} aria-label="Explore the event wing">
          <div className="wrap hall-gallery-frame">
            <div className="hall-topbar">
              <span>03 / THE EVENT WING</span>
              <p className="hall-touch-hint" hidden={!showHallGuide}>Swipe to turn. Scroll to walk.</p>
              <div className="hall-topbar-actions">
                <a className="hall-schedule-link" href="#schedule" aria-label="Schedule" title="Schedule"><CalendarDays aria-hidden="true" size={18}/></a>
                <button type="button" className="sound-toggle hall-sound-toggle" onClick={sound.toggle} aria-pressed={sound.active} aria-label={!sound.enabled ? "Turn site sound on" : sound.active ? "Turn site sound off" : "Tap to start site sound"}>{sound.active ? <Volume2 size={19}/> : <VolumeX size={19}/>}</button>
              </div>
            </div>
            <nav className="hall-navigation" aria-label="Event wing navigation">
              <div className="hall-event-actions">
                <button type="button" className="hall-current-event" onClick={click => {
                  click.currentTarget.focus({ preventScroll: true });
                  selectEvent(currentEvent);
                }} aria-label={`View ${currentEvent.title} event details`}>
                  <strong aria-live="polite">{currentEvent.title}</strong><ArrowUpRight aria-hidden="true" size={17}/>
                </button>
                <a className="hall-directory-link" href="#event-files"><LayoutGrid aria-hidden="true" size={17}/>All events</a>
              </div>
              <div className="hall-view-controls" role="group" aria-label="Choose a view of the event wing" onKeyDown={navigateHall}>
                {hallViews.map(({ view, label, Icon }) => (
                  <button type="button" key={view} value={view} aria-pressed={hallView === view} onClick={() => setHallView(view)}>
                    <Icon aria-hidden="true" size={25} strokeWidth={2.25}/><span>{label}</span>
                  </button>
                ))}
              </div>
            </nav>
          </div>
        </section>
      </div>
    </div>
    <EventQRModal event={selectedEvent} onClose={() => selectEvent(null)}/>

  </div>;
}
