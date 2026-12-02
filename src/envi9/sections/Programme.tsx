import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { events } from "../data/events";
import type { Envi9Event } from "../data/types";
import { EventQRModal } from "../components/EventQRModal";

const programme: Envi9Event[] = events;
const previewImages = ["/arkham-gate-cinematic.png", "/arkham-hall-cinematic.png", "/arkham-overlook.webp", "/joker-cinema.jpg", "/harley-cinema.jpg", "/arkham-asylum-reference.webp"];
const categories = ["All", "Build", "Battle", "Create", "Explore"] as const;
type CategoryFilter = (typeof categories)[number];
function hasPayment(event: Envi9Event) {
  const p = event.payment;
  return Boolean(!event.preview && event.fee.trim() && p?.upiId.trim() && p.payeeName.trim() && p.qrSrc.trim());
}

export function EventsSection() {
  const section = useRef<HTMLElement>(null);
  const [selection, select] = useState<Envi9Event | null>(null);
  const [category, setCategory] = useState<CategoryFilter>("All");
  const reduce = useReducedMotion();
  const visible = category === "All" ? programme : programme.filter(event => event.category === category);
  useGSAP((_, contextSafe) => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const cards = section.current!.querySelectorAll(".event-card");
      if (!cards.length) return;
      ScrollTrigger.batch(cards, {once:true, start:"top 96%", onEnter:contextSafe((batch: Element[]) => {
        gsap.from(batch, {y:28,opacity:0,stagger:.06,duration:.58,ease:"power2.out",clearProps:"transform,opacity"});
      })});
    });
    return () => media.revert();
  }, {scope:section});
  return <section id="events" ref={section} aria-labelledby="events-title" className="programme-section wrap">
    <p className="kicker"><span className="pink-rule"/> INSIDE THE ASYLUM</p>
    <div className="programme-heading"><h2 className="section-title" id="events-title">Choose your <em>challenge.</em></h2><p>A preview of eleven ways to enter the story.</p></div>
    <div className="preview-banner" role="note"><span className="preview-spark" aria-hidden="true">✦</span><p><strong>Preview lineup.</strong> Event names, formats and times are sample content. Dates, fees, venues and registration will be confirmed by the organizers.</p></div>
    <div className="event-filters" role="group" aria-label="Filter events">{categories.map(item => <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>
      {category === item && <motion.span className="event-filter-active" layoutId="event-filter" transition={reduce ? {duration:0} : {type:"spring",stiffness:360,damping:32}}/>}
      <span>{item}</span><small>{item === "All" ? programme.length : programme.filter(event => event.category === item).length}</small>
    </button>)}</div>
    <div className="event-grid" aria-live="polite">{visible.map((e,i) =>
      <article className="event-card" key={e.id} style={{"--card-index":i} as React.CSSProperties}>
        <div className="event-poster"><img src={e.preview ? previewImages[i % previewImages.length] : e.poster} alt="" width="1792" height="1024" loading="lazy"/><span className="poster-index">FILE {String(i+1).padStart(2,"0")}</span><span className="poster-suit" aria-hidden="true">✕</span><span className="poster-overlay" aria-hidden="true"/></div>
        <div className="event-card-body"><div className="event-meta"><span>{e.kind}</span><span>DAY {e.day} / {e.time}</span></div>
          <h3>{e.title}</h3><p>{e.description}</p>
          <button className="event-open" type="button" onClick={() => select(e)} aria-label={`Explore ${e.title}`}><span>{hasPayment(e) ? "Register / Pay" : "Explore event"}</span><ArrowUpRight aria-hidden="true" size={19}/></button>
        </div>
      </article>)}</div>
    <EventQRModal event={selection} onClose={() => select(null)}/>
  </section>;
}

const days = [1, 2] as const;
export function ScheduleTimeline() {
  const [day, setDay] = useState<1|2>(1);
  const tabs = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const entries = programme.filter(event => event.day === day);
  function keyboard(e: KeyboardEvent<HTMLButtonElement>) {
    if (!["ArrowLeft","ArrowRight","Home","End"].includes(e.key)) return;
    e.preventDefault();
    const next = e.key === "Home" ? 1 : e.key === "End" ? 2 : day === 1 ? 2 : 1;
    setDay(next);
    tabs.current?.querySelector<HTMLButtonElement>("#day-" + next)?.focus();
  }
  return <section id="schedule" className="schedule-section wrap" aria-labelledby="schedule-title">
    <div className="schedule-watermark" aria-hidden="true">AFTER DARK.</div>
    <div className="schedule-head"><div><p className="kicker"><span className="pink-rule"/> TWO DAYS / ONE STORY</p><h2 className="section-title" id="schedule-title">The <em>schedule.</em></h2></div>
      <div className="day-tabs" role="tablist" aria-label="Festival day" ref={tabs}>{days.map(d =>
        <button key={d} id={`day-${d}`} role="tab" aria-selected={day === d} aria-controls={`programme-${d}`} tabIndex={d === day ? 0 : -1}
          onClick={() => setDay(d)} onKeyDown={keyboard}>
          {d === day && <motion.span className="day-pill" layoutId="festival-day" transition={{duration:reduce ? 0 : .18}}/>}
          <span>Day {d}</span></button>)}</div></div>
    <p className="schedule-disclaimer">Preview timings only. Final dates and venues will be announced.</p>
    {days.map(d => <div key={d} role="tabpanel" id={`programme-${d}`} aria-labelledby={`day-${d}`} hidden={d !== day} tabIndex={0}>
      <AnimatePresence>{d === day && <motion.div initial={{opacity:reduce ? 1 : .5}} animate={{opacity:1}} transition={{duration:reduce ? 0 : .2}}>
        {entries.length ? <ol className="schedule-list">{entries.map((e,i) => <motion.li key={e.id} initial={{opacity:reduce ? 1 : .5, y:reduce ? 0 : 5}} animate={{opacity:1,y:0}} transition={{delay:reduce ? 0 : i*.04}}><strong>{e.time}</strong><span>{e.title}</span><small>{e.venue}</small></motion.li>)}</ol>
        : <div className="schedule-note"><CalendarDays aria-hidden="true"/><p>Day {d} timings and venues are yet to be announced.</p></div>}
      </motion.div>}</AnimatePresence>
    </div>)}
  </section>;
}
