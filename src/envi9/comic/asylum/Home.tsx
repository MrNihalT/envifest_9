import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent, type MouseEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Mail, MapPin, Navigation, Phone, Scissors, Send } from "lucide-react";
import { PageLink } from "./link";
import { AsylumGate } from "./AsylumGate";
import { Lightbox, type LightboxItem } from "./Lightbox";
import { caseFiles, categories, categoryLine, dayLabel, known, statusLabel, type CaseFile } from "./eventModel";
import { archivePhotos, archivePlaceholders, personnel, personnelGroupPlaceholders, showPlaceholders, sponsorTierPlaceholders, sponsors } from "./data/people";
import { contactBlocks, directionsUrl, mapEmbedUrl, siteConfig, type ContactBlock } from "./data/siteConfig";
import { COMIC_EVENTS, eventPath } from "./routes";
import { Bubble, BurstLink, CellDoor, GrinMark, JesterCard, Pending } from "./ui";
import { Backdrop, Boom, Caption, ComicPage, InkArrow, Panel, Sfx, type Shape, type Span, type Tone } from "./Panels";
import { eventArt, statArt } from "./art";
import { PageEvidence } from "./Evidence";
import { chapters, choreograph } from "./choreography";
import "./comic-book.css";

gsap.registerPlugin(ScrollTrigger);

const issue = siteConfig.edition.padStart(2, "0");

/** /comic home: one continuous graphic novel of eight pages, navigated like a comic (choreography.ts). */
export function AsylumHome() {
  const root = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  useGSAP(() => {
    if (!root.current) return;
    const navH = () => document.querySelector<HTMLElement>(".asy-nav")?.offsetHeight ?? 0;
    const scrollTo = (y: number) => { if (lenisRef.current) lenisRef.current.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); };
    const mm = choreograph(root.current, { navH, scrollTo });
    // Fonts and lazy art change measured geometry: re-measure pins and triggers once they settle.
    const refresh = () => ScrollTrigger.refresh();
    void document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => { window.removeEventListener("load", refresh); mm.revert(); };
  }, { scope: root });

  return <div ref={root} className="cb-book">
    <ComicProgress lenisRef={lenisRef} />
    <PageOneGates />
    <PageTwoTransmission />
    <PageThreeArchive />
    <PageEvidence />
    <PageFourCellBlock />
    <PageFiveCast />
    <PageSixContact />
    <PageSevenFinal />
  </div>;
}

/** Page navigator: a numbered strip on desktop, a previous/next pill on phones. Active page is set by choreography.ts. */
function ComicProgress({ lenisRef }: { lenisRef: { current: ReturnType<typeof useLenis> } }) {
  const nav = useRef<HTMLElement>(null);
  const go = (i: number) => {
    const pages = nav.current?.closest(".cb-book")?.querySelectorAll<HTMLElement>(".cb-page");
    const page = pages?.[Math.max(0, Math.min(i, pages.length - 1))];
    if (!page) return;
    const target = page.parentElement?.classList.contains("pin-spacer") ? page.parentElement : page;
    const offset = -(document.querySelector<HTMLElement>(".asy-nav")?.offsetHeight ?? 0);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (lenisRef.current) lenisRef.current.scrollTo(target, { offset, immediate: reduced });
    else target.scrollIntoView();
  };
  const step = (delta: number) => go(Number(nav.current?.dataset.current ?? 0) + delta);
  return <nav ref={nav} className="cb-progress" aria-label="Comic pages" data-current="0">
    <ol className="cb-progress-strip">
      {chapters.map((title, i) => <li key={title}>
        <button type="button" data-page={i} onClick={() => go(i)} aria-label={`Page ${i + 1}: ${title}`}>
          <span aria-hidden="true">{i + 1}</span><span className="cb-progress-tip" aria-hidden="true">{title}</span>
        </button>
      </li>)}
    </ol>
    <span className="cb-progress-rail" aria-hidden="true"><span className="cb-progress-fill" /></span>
    <div className="cb-progress-pill">
      <button type="button" onClick={() => step(-1)} aria-label="Previous page"><ChevronLeft aria-hidden="true" size={20} /></button>
      <span className="cb-progress-now">Page 1 / {chapters.length} · {chapters[0]}</span>
      <button type="button" onClick={() => step(1)} aria-label="Next page"><ChevronRight aria-hidden="true" size={20} /></button>
      <span className="cb-progress-bar" aria-hidden="true" />
    </div>
  </nav>;
}

/* ───────── Page 1: the gates (hero, intro, countdown) ───────── */

function useCountdown(target: string | null) {
  const end = target ? Date.parse(target) : NaN;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (Number.isNaN(end)) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [end]);
  if (Number.isNaN(end)) return { state: "unset" as const, parts: null };
  const left = Math.max(0, end - now);
  if (left === 0) return { state: "done" as const, parts: null };
  const s = Math.floor(left / 1000);
  return { state: "running" as const, parts: { Days: Math.floor(s / 86400), Hours: Math.floor(s / 3600) % 24, Minutes: Math.floor(s / 60) % 60, Seconds: s % 60 } };
}

function PageOneGates() {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const countdown = useCountdown(siteConfig.eventStart);
  const units = countdown.parts ?? { Days: null, Hours: null, Minutes: null, Seconds: null };

  const { contextSafe } = useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(".cb-title-word", { yPercent: 115, opacity: 0, duration: .7, stagger: .1 })
        .from(".cb-hero-bubble", { scale: .6, opacity: 0, duration: .45, ease: "back.out(2)", clearProps: "transform,opacity" }, "-=.3");
    });
    media.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
      gsap.utils.toArray<SVGGElement>("[data-depth]", root.current).forEach(layer => {
        gsap.to(layer, { yPercent: Number(layer.dataset.depth) * 24, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      });
    });
    return () => media.revert();
  }, { scope: root });

  const enter = contextSafe((event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const go = () => {
      const target = document.getElementById("asy-intro");
      target?.focus({ preventScroll: true });
      const offset = -(document.querySelector<HTMLElement>(".asy-nav")?.offsetHeight ?? 0);
      if (lenis && target) lenis.scrollTo(target, { offset, immediate: reduced });
      else target?.scrollIntoView();
    };
    if (reduced) return go();
    // The gate swings open, the page turns, and the gate quietly closes behind the visitor.
    gsap.timeline()
      .to(".asy-gate-leaf", { scaleX: .12, duration: .7, ease: "power2.inOut", overwrite: true })
      .call(go)
      .to(".asy-gate-leaf", { scaleX: 1, duration: .6, ease: "power2.out" }, "+=1.6");
  });

  return <section ref={root} id="asy-top" className="cb-page cb-page-cover" aria-labelledby="asy-hero-title" tabIndex={-1}>
    <p className="cb-page-head" aria-hidden="true"><span>{siteConfig.festivalName} · Issue #{issue}</span><span>The gates</span><span>Page 01</span></p>
    <div className="cb-grid">
      <Panel span={{ c: 8, r: 7, cs: 1, rs: 1, tc: 12, tr: 6, mc: 6, mr: 6 }} shape="slant-r" tone="night" bleed className="cb-gate-panel"
        overlay={<>
          <div className="cb-cover-box" aria-hidden="true"><JesterCard size={30} /><span>Issue<br /><b>#{issue}</b></span></div>
          <Sfx className="cb-sfx-pop cb-sfx-ha">HA!</Sfx>
          <span className="cb-tape" aria-hidden="true">Security level: restricted</span>
        </>}>
        <Backdrop src="/arkham-gate-cinematic.png" pos="50% 62%" eager className="cb-bg-gate" />
        <AsylumGate />
        <div className="cb-fog" aria-hidden="true" />
        <h1 id="asy-hero-title" className="cb-cover-title" aria-label="Welcome to the asylum">
          {["Welcome", "to the", "asylum!"].map(word => <span key={word} className="cb-title-line"><span className="cb-title-word" aria-hidden="true">{word}</span></span>)}
        </h1>
      </Panel>

      <Panel span={{ c: 4, r: 3, cs: 9, rs: 1, tc: 6, tr: 3, mc: 6, mr: 3 }} shape="wedge-b" tone="paper" num={2} tilt={.8} className="cb-intro-panel"
        overlay={<Bubble tail="left" className="cb-hero-bubble">Every genius has a little madness. Every visitor has a story. Your admission starts here.</Bubble>}>
        <Caption tone="ink">{siteConfig.campus}, {siteConfig.district}. Midnight.</Caption>
        <p className="cb-narration">The {siteConfig.departmentName} of {siteConfig.collegeName} has left the gates unlocked for <strong>{siteConfig.festivalName}</strong>.</p>
      </Panel>

      <Panel span={{ c: 4, r: 4, cs: 9, rs: 4, tc: 6, tr: 3, mc: 6, mr: 4 }} shape="wedge-t" tone="purple" num={3} tilt={-.6} className="cb-bomb-panel"
        overlay={<Sfx className="cb-sfx-pop cb-sfx-tick">tick… tick…</Sfx>}>
        <Backdrop src="/seriousGraffiti.png" pos="50% 22%" className="cb-bg-faint" />
        <Caption tone="green">{countdown.state === "running" ? "Doors open in" : countdown.state === "done" ? "Status" : "Countdown"}</Caption>
        <div className="cb-bomb">
          <Boom className="cb-bomb-boom" fill="#29143b" />
          {countdown.state === "done"
            ? <p className="cb-bomb-done">The gates have opened.</p>
            : <ul className="cb-counter" aria-label={countdown.state === "running" ? "Time until the festival" : "Countdown starts when the date is announced"}>
                {Object.entries(units).map(([label, value]) => <li key={label}>
                  <span className="cb-counter-digits" aria-hidden={value === null}>{value === null ? "--" : String(value).padStart(2, "0")}</span>
                  <span className="cb-counter-label">{label}</span>
                </li>)}
              </ul>}
        </div>
        {countdown.state === "unset" && <p className="cb-note">Date awaiting clearance. The fuse is lit when the organizers announce it.</p>}
      </Panel>

      <Panel span={{ c: 12, r: 2, cs: 1, rs: 8, tc: 12, mc: 6, mr: 3 }} shape="lean" tone="paper" className="cb-ticket-panel">
        <dl className="cb-ticket">
          <div><dt>Date</dt><dd>{siteConfig.eventDates ?? <Pending>[EVENT DATE]</Pending>}</dd></div>
          <div><dt>Time</dt><dd>{siteConfig.eventTime ?? <Pending>[EVENT TIME]</Pending>}</dd></div>
          <div><dt>Venue</dt><dd>{siteConfig.campus}, {siteConfig.district}</dd></div>
          <div><dt>Edition</dt><dd>{siteConfig.festivalName}</dd></div>
          <div><dt>Host</dt><dd>{siteConfig.collegeName}</dd></div>
        </dl>
        <div className="cb-actions">
          <BurstLink href="#asy-intro" onClick={enter}>Enter the asylum</BurstLink>
          <PageLink className="asy-btn asy-btn-ghost" to={COMIC_EVENTS}>Explore events <ArrowUpRight aria-hidden="true" size={20} /></PageLink>
        </div>
      </Panel>
    </div>
    <p className="cb-next" aria-hidden="true">Meanwhile, in the security room…</p>
    <span className="cb-folio" aria-hidden="true">1</span>
  </section>;
}

/* ───────── Page 2: the transmission and the facility (intro dialogue, about, stats) ───────── */

function PageTwoTransmission() {
  const root = useRef<HTMLDivElement>(null);
  const lines = siteConfig.introDialogue;
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".asy-tx-char", { opacity: 0, duration: .01, stagger: .028, ease: "none", scrollTrigger: { trigger: ".cb-monitor", start: "top 75%", once: true } });
    });
    return () => media.revert();
  }, { scope: root });

  const stats: { value: string; label: string; span: Span; shape: Shape; tone: Tone; fill: string }[] = [
    { value: String(caseFiles.length), label: "Events on file", span: { c: 4, r: 3, tc: 6, mc: 6, mr: 3 }, shape: "jag-r", tone: "deep", fill: "#1ddd33" },
    { value: String(siteConfig.festivalDays), label: "Festival days", span: { c: 2, r: 3, tc: 6, mc: 3, mr: 3 }, shape: "rect", tone: "ink", fill: "#be80ff" },
    { value: String(categories.length), label: "Event categories", span: { c: 3, r: 3, tc: 6, mc: 3, mr: 3 }, shape: "kite", tone: "purple", fill: "#f5f5f5" },
    { value: siteConfig.edition, label: "Edition", span: { c: 3, r: 3, tc: 6, mc: 6, mr: 3 }, shape: "slant-l", tone: "red", fill: "#f5f5f5" },
  ];

  return <div ref={root}>
    <ComicPage id="asy-intro" number={2} title="The transmission" labelledBy="asy-intro-title" next="Somewhere below, the archive door creaks open…" tabIndex={-1}>
      <Panel span={{ c: 5, r: 6, tc: 12, tr: 5, mc: 6, mr: 5 }} shape="jag-r" tone="ink" num={4} tilt={-.5} className="cb-monitor"
        overlay={<Caption tone="red" className="cb-caption-top">REC · Channel 09 · Classified</Caption>}>
        <Backdrop src="/joker-cinema.jpg" pos="58% 35%" className="cb-bg-monitor" />
        <h2 id="asy-intro-title" className="cb-panel-title">The last security transmission</h2>
        <div className="cb-crt">
          <p className="asy-sr">{lines.join(" ")}</p>
          <div aria-hidden="true">
            {lines.map((line, i) => <p key={i} className="cb-crt-line">{[...line].map((char, j) => <span key={j} className="asy-tx-char">{char}</span>)}</p>)}
            <span className="cb-cursor" />
          </div>
        </div>
      </Panel>

      <Panel span={{ c: 7, r: 6, tc: 12, tr: 6, mc: 6, mr: 7 }} shape="slant-l" tone="night" bleed num={5} className="cb-corridor-panel"
        overlay={<div className="cb-clipping">
          <p className="cb-clipping-head">Facility record <span className="asy-stamp">Classified</span></p>
          <dl>
            <div><dt>College</dt><dd>{siteConfig.collegeName}</dd></div>
            <div><dt>Department</dt><dd>{siteConfig.departmentName}</dd></div>
            <div><dt>Festival</dt><dd>{siteConfig.festivalName}</dd></div>
          </dl>
        </div>}>
        <Backdrop src="/arkham-hall-cinematic.png" pos="50% 55%" alt="A long gothic asylum hall at night, lanterns reflected on a wet stone floor" className="cb-bg-hall" />
        <div className="cb-corridor-copy">
          <h2 className="cb-over-title">Not every experiment is an accident.</h2>
          <Caption className="cb-corridor-cap">{siteConfig.festivalName} is the technology festival of the {siteConfig.departmentName} at {siteConfig.collegeName}, {siteConfig.campus}, {siteConfig.city}.</Caption>
          <Caption tone="green" className="cb-corridor-cap cb-corridor-cap-b">For two days the department turns into a facility of challenges: building, arguing, designing and exploring.</Caption>
          <p className="cb-handnote">Vision, mission &amp; participation figures: coming once the organizers publish them.</p>
        </div>
      </Panel>

      {stats.map((stat, i) => <Panel key={stat.label} span={stat.span} shape={stat.shape} tone={stat.tone} num={6 + i} tilt={i % 2 ? .7 : -.7} className="cb-stat"
        overlay={i === 1 ? <div className="cb-thought" aria-hidden="true">Pick a cell. Any cell. Just don’t say you weren’t warned.</div> : undefined}>
        <Backdrop src={statArt[i]} className="cb-bg-stat" />
        <div className="cb-stat-boom"><Boom fill={stat.fill} /><strong>{stat.value}</strong></div>
        <p className="cb-stat-label">{stat.label}</p>
      </Panel>)}
    </ComicPage>
  </div>;
}

/* ───────── Page 3: the archive (photo panels + lightbox) ───────── */

const archiveLayout: { span: Span; shape: Shape; tilt: number }[] = [
  { span: { c: 7, r: 5, cs: 1, rs: 1, tc: 12, tr: 4, mc: 6, mr: 4 }, shape: "slant-r", tilt: -.4 },
  { span: { c: 5, r: 3, tc: 6, mc: 3, mr: 3 }, shape: "wedge-t", tilt: .8 },
  { span: { c: 4, r: 3, tc: 6, mc: 3, mr: 3 }, shape: "rect", tilt: -.9 },
  { span: { c: 3, r: 3, tc: 4, mc: 6, mr: 2 }, shape: "lean", tilt: .6 },
  { span: { c: 5, r: 3, tc: 8, mc: 2, mr: 2 }, shape: "slant-l", tilt: -.5 },
  { span: { c: 3, r: 3, tc: 4, mc: 4, mr: 2 }, shape: "kite", tilt: 1 },
  { span: { c: 4, r: 3, tc: 4, mc: 3, mr: 2 }, shape: "wedge-b", tilt: -.7 },
  { span: { c: 5, r: 3, tc: 4, mc: 3, mr: 2 }, shape: "jag-l", tilt: .5 },
  { span: { c: 12, r: 2, tc: 12, mc: 6, mr: 2 }, shape: "lean", tilt: 0 },
];

function PageThreeArchive() {
  const [open, setOpen] = useState<number | null>(null);
  const items: LightboxItem[] = archivePhotos.length
    ? archivePhotos
    : archivePlaceholders.map(category => ({ alt: `Placeholder for a ${category.toLowerCase()} photograph from a previous edition`, caption: `${category} · photograph pending`, year: "Previous edition", category, placeholder: true }));

  return <ComicPage id="asy-archive" number={3} title="The archives" labelledBy="asy-archive-title" next="Someone has been pinning things to the wall…" tabIndex={-1}>
    <Panel span={{ c: 5, r: 2, cs: 8, rs: 1, tc: 12, mc: 6, mr: 3 }} shape="wedge-b" tone="red" num="A" tilt={1} className="cb-archive-title"
      overlay={<>
        <figure className="cb-polaroid" aria-hidden="true"><img src="/asylum-archive-duo.jpg" alt="" loading="lazy" decoding="async" /><figcaption>Exhibit A</figcaption></figure>
        {!archivePhotos.length && <p className="cb-sticky" aria-hidden="true">Photos not supplied yet: these frames show the layout only.</p>}
      </>}>
      <h2 id="asy-archive-title" className="cb-panel-title cb-panel-title-xl">The archives never lie</h2>
      <p className="cb-swipe" aria-hidden="true">Swipe the reel →</p>
      <p className="cb-narration cb-narration-light">Recovered memories. Unforgettable battles. A record of everything that happened before you arrived.</p>
      {!archivePhotos.length && <p className="asy-sr">Photographs from previous editions have not been supplied yet. These frames show the layout only.</p>}
    </Panel>
    {items.map((item, i) => {
      const layout = archiveLayout[i % archiveLayout.length];
      return <Panel key={`${item.category}-${i}`} span={layout.span} shape={layout.shape} tilt={layout.tilt} tone="ink" bleed interactive num={i + 1} className={`cb-photo${i === 0 ? " cb-photo-feature" : ""}`}
        overlay={<Caption tone={i % 3 === 1 ? "green" : "paper"} className="cb-photo-cap">{item.caption}</Caption>}>
        <button type="button" className="cb-photo-btn" onClick={() => setOpen(i)}>
          {item.src && !item.placeholder
            ? <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
            : <span className="cb-photo-pending" aria-hidden="true"><GrinMark /><span>Photo pending</span></span>}
          <span className="asy-sr">Open in viewer: {item.caption}, {item.year}</span>
          <span className="cb-photo-year" aria-hidden="true">{item.year}</span>
        </button>
      </Panel>;
    })}
    <Lightbox items={items} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
  </ComicPage>;
}

/* ───────── Page 4: the cell block (featured events + database preview) ───────── */

const cellLayout: { span: Span; shape: Shape; tilt: number }[] = [
  { span: { c: 7, r: 6, cs: 1, rs: 1, tc: 12, tr: 5, mc: 6, mr: 5 }, shape: "slant-r", tilt: -.5 },
  { span: { c: 5, r: 4, tc: 6, mc: 6, mr: 4 }, shape: "wedge-t", tilt: .8 },
  { span: { c: 4, r: 4, tc: 6, mc: 3, mr: 5 }, shape: "lean", tilt: -.8 },
  { span: { c: 4, r: 4, tc: 6, mc: 3, mr: 5 }, shape: "kite", tilt: .6 },
  { span: { c: 4, r: 4, tc: 6, mc: 6, mr: 4 }, shape: "jag-l", tilt: -.6 },
  { span: { c: 6, r: 4, tc: 12, mc: 6, mr: 4 }, shape: "wedge-b", tilt: .4 },
];

function EventPanel({ file, index }: { file: CaseFile; index: number }) {
  const layout = cellLayout[index];
  const art = eventArt[file.id];
  const day = dayLabel(file);
  const time = known(file.time);
  const venue = known(file.venue);
  const meta = !day && !time && !venue ? "Date, time & venue: pending" : [day, time, venue].filter(Boolean).join(" · ");
  return <Panel as="article" span={layout.span} shape={layout.shape} tilt={layout.tilt} tone={index % 2 ? "deep" : "night"} bleed interactive num={file.code} className={`cb-event${index === 0 ? " cb-event-lead" : ""}`}
    overlay={<>
      <Caption tone="green" className="cb-event-cat">{file.category} · {file.kind}</Caption>
      <div className="cb-event-reveal" aria-hidden="true"><span className="cb-event-meta">{meta}</span><span>{file.preview ? "Format and participation details will be announced." : file.description}</span></div>
      {index === 0 && <Sfx className="cb-sfx-pop cb-sfx-main">Main event!</Sfx>}
    </>}>
    {art ? <Backdrop src={art.src} pos={art.pos} className="cb-bg-event" /> : <CellDoor number={file.number} label="" tone={index % 2 ? "paper" : "purple"} />}
    <div className="cb-event-text">
      <h3 className="cb-event-title"><PageLink className="cb-stretch" to={eventPath(file.slug)}>{file.title}<span className="asy-sr">: {meta}. {statusLabel[file.status]}. Open the case file.</span></PageLink></h3>
      <p className="cb-event-foot" aria-hidden="true"><span className={`cb-stamp cb-stamp-${file.status}`}>{statusLabel[file.status]}</span><span className="cb-event-open">Open the case file</span></p>
    </div>
  </Panel>;
}

function PageFourCellBlock() {
  return <ComicPage id="asy-events" number={5} title="The cell block" labelledBy="asy-cells-title" next="Who’s paying for all this chaos?">
    <Panel span={{ c: 5, r: 2, cs: 8, rs: 1, tc: 12, mc: 6, mr: 3 }} shape="jag-r" tone="purple" num="B" tilt={-1} className="cb-cells-title"
      overlay={<span className="cb-stamp cb-stamp-pending cb-preview-stamp" aria-hidden="true">Preview records</span>}>
      <h2 id="asy-cells-title" className="cb-panel-title cb-panel-title-xl">Choose your experiment.</h2>
      <p className="cb-narration cb-narration-light">Every cell contains a different challenge. Choose carefully. Not every experiment is meant for everyone.</p>
      <p className="asy-sr">Preview: event names are from the organizers. Formats, dates, venues and registration will be announced.</p>
    </Panel>
    {caseFiles.slice(0, 6).map((file, i) => <EventPanel key={file.id} file={file} index={i} />)}
    <Panel span={{ c: 6, r: 4, tc: 12, mc: 6, mr: 6 }} shape="slant-l" tone="ink" num="C" className="cb-db"
      overlay={<BurstLink to={COMIC_EVENTS} className="cb-db-burst">Open all classified files</BurstLink>}>
      <Backdrop src="/floor-mask-clown.png" pos="50% 40%" className="cb-bg-db" />
      <h2 className="cb-panel-title">The complete experiment database</h2>
      <p className="cb-narration cb-narration-light">Every challenge. Every competition. Every restricted file. The complete list is waiting inside.</p>
      <dl className="cb-db-counts">
        <div className="cb-db-total"><dt>Total files</dt><dd>{caseFiles.length}</dd></div>
        {categories.map(category => <div key={category}><dt>{category}<small>{categoryLine[category]}</small></dt><dd>{caseFiles.filter(f => f.category === category).length}</dd></div>)}
      </dl>
    </Panel>
  </ComicPage>;
}

/* ───────── Page 5: the cast (sponsors wall + personnel) ───────── */

function PageFiveCast() {
  const sponsorList = sponsors.length ? sponsors : showPlaceholders ? sponsorTierPlaceholders.map((tier, i) => ({ name: `Sponsor ${i + 1}`, tier, logo: "", url: undefined as string | undefined })) : [];
  const people = personnel.length ? personnel : showPlaceholders ? personnelGroupPlaceholders.map(group => ({ name: "Name pending", role: group, group, photo: "" })) : [];
  const plaque = (s: { name: string; tier: string; logo: string }) => <>
    <span className="cb-plaque-tier">{s.tier}</span>
    {s.logo ? <img src={s.logo} alt={s.name} loading="lazy" /> : <span className="cb-plaque-empty">Logo pending</span>}
  </>;

  return <ComicPage number={6} title="The cast" labelledBy="asy-sponsors-title" next="Lost already? There’s a number to call…">
    <Panel id="asy-sponsors" span={{ c: 8, r: 6, cs: 1, rs: 1, tc: 12, tr: 5, mc: 6, mr: 7 }} shape="wedge-t" tone="deep" num={1} className="cb-wall"
      overlay={<Sfx className="cb-sfx-pop cb-sfx-clink">Clink!</Sfx>}>
      <Backdrop src="/harley-wall-mural.png" pos="50% 25%" className="cb-bg-wall" />
      <h2 id="asy-sponsors-title" className="cb-over-title cb-wall-title">The people funding the madness</h2>
      <Caption className="cb-wall-cap">Behind every experiment stands an organization willing to support the chaos.</Caption>
      <ul className="cb-plaques">
        {sponsorList.length
          ? sponsorList.map((s, i) => <li key={`${s.name}-${i}`} className={i === 0 ? "cb-plaque-lead" : undefined}>
              {s.url
                ? <a className="cb-plaque" href={s.url} target="_blank" rel="noopener noreferrer">{plaque(s)}<span className="asy-sr"> (opens {s.name} website)</span></a>
                : <div className="cb-plaque">{plaque(s)}</div>}
            </li>)
          : [1, 2, 3].map(n => <li key={n} className={n === 1 ? "cb-plaque-lead" : undefined}><div className="cb-plaque cb-plaque-vacant"><span className="cb-plaque-tier">Plaque {n}</span><span className="cb-plaque-empty">Vacant</span></div></li>)}
      </ul>
      {!sponsors.length && <p className="cb-note cb-wall-note">{showPlaceholders ? "Dev placeholder plaques: no sponsors have been confirmed. These show only on the development server." : "Partner announcements are coming. No sponsors are listed until they are confirmed."}</p>}
    </Panel>

    <Panel span={{ c: 4, r: 3, cs: 9, rs: 1, tc: 6, mc: 6, mr: 3 }} shape="kite" tone="paper" num={2} tilt={1.2} interactive className="cb-ad"
      overlay={<Sfx className="cb-sfx-ad">Wanted!</Sfx>}>
      <div className="cb-ad-mug" aria-hidden="true"><img src="/joker-dc.jpg" alt="" loading="lazy" decoding="async" /></div>
      <div className="cb-ad-copy">
      <p className="cb-ad-kicker">Vacancy notice</p>
      <p className="cb-ad-title">Become an authorized partner</p>
      <a className="cb-stretch cb-ad-link" href="#asy-contact">Ask the facility about supporting {siteConfig.festivalName}</a>
      </div>
    </Panel>

    <Panel id="asy-personnel" span={{ c: 4, r: 3, cs: 9, rs: 4, tc: 6, mc: 6, mr: 3 }} shape="slant-l" tone="red" num={3} tilt={-.8} className="cb-cast-title"
      overlay={<img className="cb-cutout cb-cutout-joker" src="/joker-transparent.png" alt="" aria-hidden="true" loading="lazy" decoding="async" />}>
      <h2 className="cb-panel-title cb-panel-title-xl">Meet the people running this facility</h2>
      <p className="cb-narration cb-narration-light">Someone has to keep the asylum operational.</p>
    </Panel>

    <Panel span={{ c: 12, r: 4, tc: 12, mc: 6, mr: 5 }} shape="lean" tone="ink" num={4} className="cb-roster-panel">
      <Backdrop src="/asylum-aged-stone.png" className="cb-bg-stone" />
      {people.length
        ? <ul className="cb-roster">{people.map((p, i) => <li key={`${p.role}-${i}`} className="cb-mug" style={{ "--tilt": `${[-2, 1.5, -1, 2][i % 4]}deg` } as CSSProperties}>
            <div className="cb-mug-photo">{p.photo ? <img src={p.photo} alt={`Portrait of ${p.name}`} loading="lazy" /> : <GrinMark />}<span className="cb-mug-id" aria-hidden="true">ID-{String(i + 1).padStart(3, "0")}</span></div>
            <p className="cb-mug-name">{p.name}</p>
            <p className="cb-mug-role">{p.role}</p>
          </li>)}</ul>
        : <div className="cb-casting">
            <div className="cb-casting-faces" aria-hidden="true">{[0, 1, 2].map(i => <span key={i}><GrinMark /><b>?</b></span>)}</div>
            <Bubble tail="left" className="cb-casting-bubble">Personnel files are being prepared and will be published by the organizers.</Bubble>
          </div>}
      {showPlaceholders && !personnel.length && <p className="cb-note">Dev placeholder ID cards: no team members have been supplied. They show only on the development server.</p>}
    </Panel>
  </ComicPage>;
}

/* ───────── Page 6: communication (contact advertisement + location) ───────── */

function contactValue(block: ContactBlock) {
  if (!block.value) return <Pending>{block.placeholder}</Pending>;
  if (block.kind === "email") return <a href={`mailto:${block.value}`}>{block.value}</a>;
  if (block.kind === "phone") return <a href={`tel:${block.value.replace(/\s+/g, "")}`}>{block.value}</a>;
  if (block.kind === "url") return <a href={block.value} target="_blank" rel="noopener noreferrer">{block.value}</a>;
  return block.value;
}

type Field = "name" | "email" | "phone" | "subject" | "message";
type FormState = { status: "idle" | "sending" | "sent" | "error" | "offline"; message: string };

function ContactForm() {
  const id = useId();
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [state, setState] = useState<FormState>({ status: "idle", message: "" });
  const sending = state.status === "sending";

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<Field, string>;
    const next: Partial<Record<Field, string>> = {};
    if (!data.name?.trim()) next.name = "Enter your full name.";
    if (!data.email?.trim()) next.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) next.email = "Enter a valid email address, like name@example.com.";
    if (data.phone?.trim() && !/^[+\d][\d\s-]{6,}$/.test(data.phone.trim())) next.phone = "Use digits, spaces or dashes only.";
    if (!data.subject?.trim()) next.subject = "Add a subject.";
    if (!data.message?.trim() || data.message.trim().length < 10) next.message = "Write a message of at least 10 characters.";
    setErrors(next);
    const first = (Object.keys(next) as Field[])[0];
    if (first) { form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); setState({ status: "idle", message: "" }); return; }

    // Integration point: siteConfig.contactEndpoint. Without it nothing is sent, and the form says so.
    if (!siteConfig.contactEndpoint) {
      setState({ status: "offline", message: "Not sent. The transmission line is not connected yet, so this static site cannot deliver messages. Please use the contact details once they are published." });
      return;
    }
    setState({ status: "sending", message: "Sending transmission…" });
    try {
      const response = await fetch(siteConfig.contactEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      setState({ status: "sent", message: "Transmission received by the server. The organizers will reply by email." });
    } catch {
      setState({ status: "error", message: "The transmission failed. Your message was not sent; please try again." });
    }
  };

  const field = (name: Field, label: string, props: { type?: string; required?: boolean; autoComplete?: string; textarea?: boolean }) => {
    const error = errors[name];
    const common = { id: `${id}-${name}`, name, "aria-invalid": Boolean(error), "aria-describedby": error ? `${id}-${name}-error` : undefined, required: props.required, autoComplete: props.autoComplete };
    return <div className={`asy-field${props.textarea ? " asy-field-wide" : ""}`}>
      <label htmlFor={common.id}>{label}{props.required ? <span aria-hidden="true"> *</span> : <span className="asy-optional"> (optional)</span>}</label>
      {props.textarea ? <textarea rows={4} {...common} /> : <input type={props.type ?? "text"} {...common} />}
      {error && <p id={`${id}-${name}-error`} className="asy-field-error">{error}</p>}
    </div>;
  };

  return <form className="cb-coupon" noValidate onSubmit={event => void submit(event)} aria-describedby={`${id}-status`}>
    <p className="cb-coupon-head"><Scissors aria-hidden="true" size={18} /> Clip &amp; send · transmission coupon</p>
    <div className="asy-form-fields">
      {field("name", "Full name", { required: true, autoComplete: "name" })}
      {field("email", "Email address", { type: "email", required: true, autoComplete: "email" })}
      {field("phone", "Phone number", { type: "tel", autoComplete: "tel" })}
      {field("subject", "Subject", { required: true })}
      {field("message", "Message", { required: true, textarea: true })}
    </div>
    <button type="submit" className="asy-btn asy-btn-red" disabled={sending} aria-disabled={sending}><Send aria-hidden="true" size={18} /> {sending ? "Sending…" : "Send transmission"}</button>
    <p id={`${id}-status`} role="status" aria-live="polite" className={`asy-form-status asy-form-${state.status}`}>{state.message}</p>
  </form>;
}

function PageSixContact() {
  const address: [string, string | null][] = [
    ["Institution", siteConfig.collegeName], ["Department", siteConfig.departmentName], ["Area", siteConfig.campus], ["City", siteConfig.city],
    ["District", siteConfig.district], ["State", siteConfig.state], ["Country", siteConfig.country], ["Postal code", siteConfig.postalCode],
    ["Parking", siteConfig.parking], ["Entry", siteConfig.entryInstructions], ["Event-day directions", siteConfig.directions],
  ];
  return <ComicPage id="asy-contact" number={7} title="Communication" labelledBy="asy-contact-title" next="One last thing before the doors close…" tabIndex={-1}>
    <Panel span={{ c: 7, r: 8, cs: 1, rs: 1, tc: 12, tr: 7, mc: 6, mr: 9 }} shape="wedge-t" tone="paper" num={1} className="cb-advert"
      overlay={<div className="cb-advert-burst" aria-hidden="true"><Boom fill="#e3102b" /><span>Free!<small>No stamp needed</small></span></div>}>
      <img className="cb-advert-figure" src="/joker-walking-ink.png" alt="" aria-hidden="true" loading="lazy" decoding="async" />
      <p className="cb-advert-kicker">An announcement from the facility</p>
      <h2 id="asy-contact-title" className="cb-advert-title">Lost? Confused? <em>Contact the facility.</em></h2>
      <p className="cb-advert-lead">Every question has an answer. Every visitor has a contact point.</p>
      <ContactForm />
    </Panel>

    <Panel span={{ c: 5, r: 4, cs: 8, rs: 1, tc: 12, mc: 6, mr: 5 }} shape="jag-l" tone="purple" num={2} tilt={.8} className="cb-hotline"
      overlay={<><Sfx className="cb-sfx-pop cb-sfx-ring">Ring! Ring!</Sfx><figure className="cb-hotline-photo" aria-hidden="true"><img src="/seriousGraffiti.png" alt="" loading="lazy" decoding="async" /><figcaption>Caller ID: unknown</figcaption></figure></>}>
      <h3 className="cb-panel-title">The hotline directory</h3>
      <ul className="cb-hotline-list">
        {contactBlocks.map(block => <li key={block.label}>
          {block.kind === "phone" ? <Phone aria-hidden="true" size={18} /> : <Mail aria-hidden="true" size={18} />}
          <div><p className="cb-hotline-label">{block.label}</p><p className="cb-hotline-value">{contactValue(block)}</p></div>
        </li>)}
      </ul>
    </Panel>

    <Panel span={{ c: 5, r: 4, cs: 8, rs: 5, tc: 12, mc: 6, mr: 6 }} shape="slant-l" tone="ink" num={3} tilt={-.6} className="cb-location"
      overlay={<InkArrow className="cb-location-arrow" />}>
      <Backdrop src="/arkham-overlook.webp" pos="50% 40%" className="cb-bg-overlook" />
      <h2 className="cb-panel-title">Find your way into the asylum</h2>
      <dl className="cb-address">{address.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value ?? <Pending />}</dd></div>)}</dl>
      <a className="asy-btn asy-btn-red cb-directions" href={directionsUrl} target="_blank" rel="noopener noreferrer"><Navigation aria-hidden="true" size={20} /> Get directions<span className="asy-sr"> (opens Google Maps)</span></a>
    </Panel>

    <Panel span={{ c: 12, r: 5, tc: 12, mc: 6, mr: 5 }} shape="lean" tone="night" bleed num={4} className="cb-map-panel"
      overlay={<Caption tone="green" className="cb-map-cap"><MapPin aria-hidden="true" size={16} /> X marks the facility: {siteConfig.collegeName}, {siteConfig.campus}</Caption>}>
      <Backdrop src="/arkham-asylum-reference.webp" pos="50% 60%" />
      <iframe title={`Map showing ${siteConfig.collegeName}, ${siteConfig.campus}`} src={mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
    </Panel>
  </ComicPage>;
}

/* ───────── Page 7: the final splash ───────── */

function PageSevenFinal() {
  return <ComicPage number={8} title="The final page" labelledBy="asy-final-title">
    <Panel span={{ c: 12, r: 6, tc: 12, mc: 6, mr: 8 }} shape="wedge-b" tone="purple" bleed className="cb-splash"
      overlay={<><Sfx className="cb-sfx-pop cb-sfx-knock">Knock knock!</Sfx><Caption tone="ink" className="cb-the-end">The end…?</Caption></>}>
      <Backdrop src="/joker-flag-scene.png" pos="78% 50%" className="cb-bg-splash" />
      <div className="cb-splash-lines" aria-hidden="true" />
      <div className="cb-splash-ink" aria-hidden="true" />
      <div className="cb-splash-inner">
        <Caption tone="red">Issue #{issue} · Final page</Caption>
        <GrinMark className="cb-splash-grin" />
        <h2 id="asy-final-title" className="cb-splash-title">The doors won’t stay open forever.</h2>
        <Bubble tail="down" className="cb-splash-bubble">Your admission to the asylum is waiting. Choose your challenge and become part of the story.</Bubble>
        <div className="cb-actions">
          {siteConfig.registrationUrl
            ? <BurstLink href={siteConfig.registrationUrl}>Register now</BurstLink>
            : <p className="asy-closed"><span className="asy-led asy-led-red" /> Registration opens when the programme is published.</p>}
          <PageLink className="asy-btn asy-btn-ghost" to={COMIC_EVENTS}>Explore all events <ArrowUpRight aria-hidden="true" size={20} /></PageLink>
        </div>
      </div>
    </Panel>
  </ComicPage>;
}
