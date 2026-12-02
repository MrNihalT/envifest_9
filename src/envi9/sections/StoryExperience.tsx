import { lazy, Suspense, useRef, useState, type KeyboardEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Volume2, VolumeX } from "lucide-react";
import { useStorySound } from "../components/StorySound";
import { events } from "../data/events";
import { EventQRModal } from "../components/EventQRModal";
import type { Envi9Event } from "../data/types";
import type { HallView } from "../components/AsylumScene";

gsap.registerPlugin(ScrollTrigger);
const AsylumScene = lazy(() => import("../components/AsylumScene").then(module => ({ default: module.AsylumScene })));
const galleryEvents = events as Envi9Event[];

const files = [
  { id: "joker", name: "The Joker", role: "The mastermind", image: "/joker-cinema.jpg", alt: "Close portrait of the Joker in theatrical face paint", quote: "A little chaos makes room for a brilliant idea.", note: "The Joker takes the lead in this year's story. His invitation: bring your sharpest ideas into the open." },
  { id: "harley", name: "Harley Quinn", role: "The accomplice", image: "/harley-cinema.jpg", alt: "Portrait of Harley Quinn with a mallet", quote: "Rules are more interesting when you know how to bend them.", note: "Harley brings colour, nerve and an appetite for the unexpected to the asylum's halls." },
  { id: "batman", name: "The Batman", role: "The counterforce", image: "/arkham-overlook.webp", alt: "Batman overlooking Arkham's rooftops beneath a stormy moon", quote: "Look closer. The answer is always in the details.", note: "Across the rooftops, a watchful rival reminds us that every good puzzle has a solution." },
] as const;

export function StoryExperience() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [hallView, setHallView] = useState<HallView>("centre");
  const [hallBay, setHallBay] = useState(0);
  const [selectedEvent, selectEvent] = useState<Envi9Event | null>(null);
  const sound = useStorySound();
  const bayEvents = galleryEvents.slice(hallBay * 4, hallBay * 4 + 4);
  const visibleBayEvents = hallView === "right" ? [...bayEvents.slice(2), ...bayEvents.slice(0, 2)] : bayEvents;

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".asylum-step-copy, .arkham-scroll-reveal").forEach(element => {
        gsap.from(element, { y: 36, opacity: 0, duration: .75, ease: "power2.out", scrollTrigger: { trigger: element, start: "top 82%", once: true } });
      });
    });
    return () => media.revert();
  }, { scope: root });

  const choose = (index: number) => { setActive(index); sound.cue("card"); };
  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? files.length - 1 : (active + (event.key === "ArrowRight" ? 1 : -1) + files.length) % files.length;
    choose(next);
    root.current?.querySelector<HTMLButtonElement>("#file-tab-" + next)?.focus();
  };

  return <div className="arkham-story" ref={root}>
    <div className="asylum-journey">
      <div className="asylum-stage"><Suspense fallback={<div className="asylum-world asylum-world-fallback" aria-hidden="true"/>}><AsylumScene hallView={hallView} hallBay={hallBay} onPosterSelect={selectEvent}/></Suspense></div>
      <div className="asylum-steps">
        <section className="asylum-step asylum-step-arrival" aria-labelledby="arkham-title">
          <div className="wrap asylum-step-frame">
            <div className="arkham-topline"><a className="arkham-wordmark" href="#top" aria-label="ENVI Nine, back to top">ENVI<span>9</span><small>THE WILD CARD EDITION</small></a><span>ST. JOSEPH’S COLLEGE (AUTONOMOUS)<br/>DEVAGIRI · CALICUT</span></div>
            <div className="asylum-hero-layout"><div className="asylum-step-copy asylum-hero-copy"><p className="arkham-overline"><span className="live-indicator"/> TRANSMISSION 09 / THE JOKER HAS THE KEYS</p><h1 id="arkham-title">Enter<br/><em>Arkham.</em></h1><p className="arkham-hero-lead">A different kind of madness is coming to Devagiri.</p><p className="arkham-hero-body">ENVI 9 is the techfest of the Department of Computer Science. Follow the Joker through an asylum of ideas, challenges and surprises.</p><div className="arkham-hero-actions"><a className="arkham-button" href="#events">Explore the programme</a><a className="arkham-text-link" href="#schedule">View two-day schedule</a></div></div><figure className="hero-portrait"><img src="/joker-cinema.jpg" alt="The Joker's painted face emerging from the dark" loading="eager"/><figcaption><span>SUBJECT 001</span><strong>THE JOKER</strong><span>STATUS / AT LARGE</span></figcaption></figure></div>
            <div className="arkham-hero-bottom"><span>ENVI NINE / THE GATES ARE OPEN</span><a href="#gate">SCROLL TO APPROACH <span aria-hidden="true">↓</span></a><button type="button" className="sound-toggle" onClick={sound.toggle} aria-pressed={sound.enabled} aria-label={sound.enabled ? "Turn sound off" : "Turn sound on"}>{sound.enabled ? <Volume2 size={17}/> : <VolumeX size={17}/>} SOUND {sound.enabled ? "ON" : "OFF"}</button></div>
          </div>
        </section>
        <section id="gate" className="asylum-step asylum-step-gate" aria-labelledby="gate-title"><div className="wrap asylum-step-frame asylum-align-right"><div className="asylum-step-copy gate-message"><p className="arkham-label">01 / THE GATE</p><h2 id="gate-title">The locks<br/>are <em>off.</em></h2><p>Someone opened Arkham after dark. The Joker left the door ajar and a challenge on the other side.</p><span className="gate-scribble" aria-hidden="true">HA HA HA</span></div></div></section>
        <section id="threshold" className="asylum-step asylum-step-threshold" aria-labelledby="threshold-title"><div className="wrap asylum-step-frame"><div className="asylum-step-copy threshold-message"><p className="arkham-label">02 / THROUGH THE DOORS</p><h2 id="threshold-title">Every idea<br/>has a <em>way in.</em></h2><p>Step beyond the gate. The asylum halls are full of challenges, surprises and strange new possibilities.</p><a className="arkham-text-link" href="#hall">Enter the hall</a></div></div></section>
        <section id="hall" className="asylum-step asylum-step-hall" aria-labelledby="hall-title">
          <div className="wrap hall-gallery-frame">
            <div className="hall-gallery-top">
              <div className="hall-gallery-intro asylum-step-copy">
                <p className="arkham-label">03 / THE EVENT WING</p>
                <h2 id="hall-title">The walls have <em>plans.</em></h2>
                <p>Turn toward a wall and open a poster. Event details remain previews until confirmed by the organizers.</p>
              </div>
              <div className="hall-view-controls" role="group" aria-label="Turn camera in the event wing">
                {(["left", "centre", "right"] as const).map(view => <button key={view} type="button" aria-pressed={hallView === view} onClick={() => setHallView(view)}>{view === "centre" ? "Look ahead" : `${view === "left" ? "Left" : "Right"} wall`}</button>)}
              </div>
            </div>
            <div className="hall-gallery-bottom">
              <div className="hall-bay-heading"><p className="arkham-label">ARCH {String(hallBay + 1).padStart(2,"0")} / 03</p><p aria-live="polite">{hallView === "centre" ? "Both walls" : `${hallView === "left" ? "Left" : "Right"} wall in view`} · {bayEvents.length} events</p></div>
              <div className="hall-gallery-posters" aria-label="Events in this arch">
                {visibleBayEvents.map(event => <button key={event.id} type="button" className="hall-gallery-poster" onClick={() => selectEvent(event)}>
                  <span>{event.kind} · Day {event.day}</span><strong>{event.title}</strong><small>Open event details</small>
                </button>)}
              </div>
              <div className="hall-gallery-footer">
                <div className="hall-bay-controls"><button type="button" onClick={() => setHallBay(value => Math.max(0,value - 1))} disabled={hallBay === 0}>Previous arch</button><button type="button" onClick={() => setHallBay(value => Math.min(2,value + 1))} disabled={hallBay === 2}>Next arch</button></div>
                <a href="#events">View all eleven events</a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
    <EventQRModal event={selectedEvent} onClose={() => selectEvent(null)}/>

    <section id="characters" className="character-section wrap" aria-labelledby="characters-title">
      <div className="character-heading arkham-scroll-reveal"><div><p className="arkham-label">ARKHAM / PERSONNEL RECORDS</p><h2 id="characters-title">Everyone has<br/><em>a part to play.</em></h2></div><p>Three figures. Three ways into the story. Open a file to meet the faces behind this year’s theme.</p></div>
      <div className="character-layout arkham-scroll-reveal">
        <div className="character-tabs" role="tablist" aria-label="Character files">{files.map((file, index) => <button key={file.id} type="button" id={"file-tab-" + index} role="tab" aria-selected={active === index} aria-controls="character-panel" tabIndex={active === index ? 0 : -1} onClick={() => choose(index)} onKeyDown={onTabKey}><span className="file-index">0{index + 1} / SUBJECT</span><strong>{file.name}</strong><span className="file-role">{file.role}</span></button>)}</div>
        <div id="character-panel" className={"character-panel character-" + files[active].id} role="tabpanel" aria-labelledby={"file-tab-" + active} tabIndex={0}><div className="character-photo"><img src={files[active].image} alt={files[active].alt} loading="lazy"/></div><div className="character-panel-copy"><p className="arkham-label">CLASSIFIED / ENVI 9</p><blockquote>“{files[active].quote}”</blockquote><p>{files[active].note}</p></div></div>
      </div>
    </section>
  </div>;
}
