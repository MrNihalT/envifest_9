import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { ArrowUpRight, Mail, MapPin, Navigation, Phone, Send } from "lucide-react";
import { PageLink } from "./link";
import { AsylumGate } from "./AsylumGate";
import { EventCard } from "./EventCard";
import { Lightbox, type LightboxItem } from "./Lightbox";
import { caseFiles, categories, categoryLine } from "./eventModel";
import { archivePhotos, archivePlaceholders, personnel, personnelGroupPlaceholders, showPlaceholders, sponsorTierPlaceholders, sponsors } from "./data/people";
import { contactBlocks, directionsUrl, mapEmbedUrl, siteConfig, type ContactBlock } from "./data/siteConfig";
import { COMIC_EVENTS } from "./routes";
import { Bubble, BurstLink, GrinMark, JesterCard, Pending, SectionHead } from "./ui";

gsap.registerPlugin(ScrollTrigger);

export function AsylumHome() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      ScrollTrigger.batch(".asy-pop", {
        once: true, start: "top 90%",
        onEnter: batch => gsap.from(batch, { y: 28, scale: .94, opacity: 0, duration: .5, ease: "back.out(1.8)", stagger: .07, clearProps: "transform,opacity" }),
      });
    });
    return () => media.revert();
  }, { scope: root });

  return <div ref={root}>
    <Hero />
    <Transmission />
    <Archive />
    <About />
    <CellBlock />
    <Database />
    <Sponsors />
    <Personnel />
    <Contact />
    <Venue />
    <FinalWarning />
  </div>;
}

/* ───────── 02 Hero ───────── */

function Hero() {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const title = "Welcome to the asylum";

  const { contextSafe } = useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(".asy-hero-word", { yPercent: 110, opacity: 0, rotate: -6, duration: .7, stagger: .09 })
        .from(".asy-hero-bubble, .asy-hero-meta, .asy-hero-actions", { y: 24, opacity: 0, duration: .5, stagger: .1 }, "-=.3")
        .from(".asy-hero-deco", { scale: 0, opacity: 0, duration: .45, ease: "back.out(2.4)", stagger: .08 }, "-=.4");
    });
    media.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
      gsap.utils.toArray<SVGGElement>("[data-depth]", root.current).forEach(layer => {
        gsap.to(layer, { yPercent: Number(layer.dataset.depth) * 30, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      });
    });
    return () => media.revert();
  }, { scope: root });

  const enter = contextSafe((event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const go = () => {
      const target = document.getElementById("asy-intro");
      target?.focus({ preventScroll: true });
      const offset = -(document.querySelector<HTMLElement>(".asy-nav")?.offsetHeight ?? 0);
      if (lenis && target) lenis.scrollTo(target, { offset, immediate: matchMedia("(prefers-reduced-motion: reduce)").matches });
      else target?.scrollIntoView();
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return go();
    // The gate swings open, the page moves on, and the gate quietly closes behind the visitor.
    gsap.timeline()
      .to(".asy-gate-leaf", { scaleX: .12, duration: .7, ease: "power2.inOut", overwrite: true })
      .call(go)
      .to(".asy-gate-leaf", { scaleX: 1, duration: .6, ease: "power2.out" }, "+=1.6");
  });

  return <section ref={root} id="asy-top" className="asy-hero" aria-labelledby="asy-hero-title" tabIndex={-1}>
    <div className="asy-hero-scene" aria-hidden="true">
      <AsylumGate />
      <div className="asy-fog asy-fog-a" />
      <div className="asy-fog asy-fog-b" />
      <div className="asy-action-lines" />
    </div>

    <span className="asy-stamp asy-hero-deco asy-hero-issue" aria-hidden="true">Issue #{siteConfig.edition.padStart(2, "0")}</span>
    <span className="asy-hero-deco asy-hero-security" aria-hidden="true">Security level: restricted</span>
    <span className="asy-hero-deco asy-hero-card" aria-hidden="true"><JesterCard size={54} /></span>
    <span className="asy-hero-deco asy-sfx asy-hero-ha" aria-hidden="true">HA!</span>

    <div className="asy-wrap asy-hero-content">
      <p className="asy-code asy-hero-kicker">{siteConfig.departmentName} presents {siteConfig.festivalName}</p>
      <h1 id="asy-hero-title" className="asy-display asy-hero-title" aria-label={title}>
        {["Welcome", "to the", "asylum"].map(word => <span key={word} className="asy-hero-line"><span className="asy-hero-word" aria-hidden="true">{word}</span></span>)}
      </h1>
      <Bubble className="asy-hero-bubble" tail="left">Every genius has a little madness. Every visitor has a story. Your admission starts here.</Bubble>
      <dl className="asy-hero-meta">
        <div><dt>Date</dt><dd>{siteConfig.eventDates ?? <Pending>[EVENT DATE]</Pending>}</dd></div>
        <div><dt>Venue</dt><dd>{siteConfig.campus}, {siteConfig.district}</dd></div>
        <div><dt>Edition</dt><dd>{siteConfig.festivalName}</dd></div>
        <div><dt>Host</dt><dd>{siteConfig.collegeName}</dd></div>
      </dl>
      <div className="asy-hero-actions">
        <BurstLink href="#asy-intro" onClick={enter}>Enter the asylum</BurstLink>
        <PageLink className="asy-btn asy-btn-ghost" to={COMIC_EVENTS}>Explore events <ArrowUpRight aria-hidden="true" size={20} /></PageLink>
      </div>
    </div>
  </section>;
}

/* ───────── 03 Transmission + countdown ───────── */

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

function Transmission() {
  const root = useRef<HTMLElement>(null);
  const countdown = useCountdown(siteConfig.eventStart);
  const lines = siteConfig.introDialogue;

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      // Plays once per visit when the monitor comes into view.
      gsap.from(".asy-tx-char", {
        opacity: 0, duration: .01, stagger: .028, ease: "none",
        scrollTrigger: { trigger: ".asy-monitor", start: "top 75%", once: true },
      });
    });
    return () => media.revert();
  }, { scope: root });

  const units = countdown.parts ?? { Days: null, Hours: null, Minutes: null, Seconds: null };

  return <section ref={root} id="asy-intro" className="asy-section asy-transmission" aria-labelledby="asy-intro-title" tabIndex={-1}>
    <div className="asy-wrap">
      <SectionHead code="Section 03 · Intercepted transmission" id="asy-intro-title" title="The last security transmission" />
      <div className="asy-console">
        <div className="asy-monitor asy-pop">
          <p className="asy-monitor-bar"><span className="asy-led asy-led-red" /> REC · Channel 09 <span>Classified</span></p>
          <div className="asy-monitor-screen">
            <p className="asy-sr">{lines.join(" ")}</p>
            <div aria-hidden="true">
              {lines.map((line, i) => <p key={i} className="asy-tx-line">{[...line].map((char, j) => <span key={j} className="asy-tx-char">{char}</span>)}</p>)}
              <span className="asy-cursor" />
            </div>
          </div>
        </div>

        <div className="asy-counter-panel asy-pop">
          <p className="asy-code">{countdown.state === "running" ? "Doors open in" : countdown.state === "done" ? "Status" : "Countdown"}</p>
          {countdown.state === "done"
            ? <p className="asy-counter-done asy-display">The gates have opened.</p>
            : <ul className="asy-counter" aria-label={countdown.state === "running" ? "Time until the festival" : "Countdown starts when the date is announced"}>
                {Object.entries(units).map(([label, value]) => <li key={label}>
                  <span className="asy-counter-digits" aria-hidden={value === null}>{value === null ? "--" : String(value).padStart(2, "0")}</span>
                  <span className="asy-counter-label">{label}</span>
                </li>)}
              </ul>}
          {countdown.state === "unset" && <p className="asy-counter-note"><span className="asy-led" /> Date awaiting clearance. The countdown starts when the organizers announce it.</p>}
          <dl className="asy-tx-meta">
            <div><dt>Date</dt><dd>{siteConfig.eventDates ?? <Pending>[EVENT DATE]</Pending>}</dd></div>
            <div><dt>Time</dt><dd>{siteConfig.eventTime ?? <Pending>[EVENT TIME]</Pending>}</dd></div>
            <div><dt>Venue</dt><dd>{siteConfig.collegeName}, {siteConfig.campus}</dd></div>
            <div><dt>Edition</dt><dd>{siteConfig.festivalName}</dd></div>
          </dl>
        </div>
      </div>
    </div>
  </section>;
}

/* ───────── 04 Archive ───────── */

const archiveTilt = [-1.5, 2, -2, 1, 2.5, -1, 1.5, -2.5];

function Archive() {
  const [open, setOpen] = useState<number | null>(null);
  const items: LightboxItem[] = archivePhotos.length
    ? archivePhotos
    : archivePlaceholders.map(category => ({ alt: `Placeholder for a ${category.toLowerCase()} photograph from a previous edition`, caption: `${category} · photograph pending`, year: "Previous edition", category, placeholder: true }));

  return <section id="asy-archive" className="asy-section asy-archive" aria-labelledby="asy-archive-title" tabIndex={-1}>
    <div className="asy-wrap">
      <SectionHead code="Section 04 · Memory archive" id="asy-archive-title" title="The archives never lie"
        lead="Recovered memories. Unforgettable battles. A record of everything that happened before you arrived." />
      {!archivePhotos.length && <p className="asy-notice"><span className="asy-tag asy-tag-red">Placeholders</span> Photographs from previous editions have not been supplied yet. These frames show the layout only.</p>}
      <ul className="asy-gallery">
        {items.map((item, i) => <li key={`${item.category}-${i}`} className={`asy-pop${i === 0 ? " asy-gallery-feature" : ""}`}>
          <button type="button" className="asy-photo" style={{ "--tilt": `${archiveTilt[i % archiveTilt.length]}deg` } as CSSProperties} onClick={() => setOpen(i)}>
            {item.src && !item.placeholder
              ? <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
              : <span className="asy-photo-placeholder" aria-hidden="true"><span>Photo pending</span></span>}
            <span className="asy-photo-caption"><span className="asy-code">{item.year}</span>{item.caption}</span>
            <span className="asy-sr">Open in viewer</span>
          </button>
        </li>)}
      </ul>
    </div>
    <Lightbox items={items} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
  </section>;
}

/* ───────── 05 About ───────── */

function About() {
  const stats = [
    { value: String(caseFiles.length), label: "Events on file" },
    { value: String(siteConfig.festivalDays), label: "Festival days" },
    { value: String(categories.length), label: "Event categories" },
    { value: siteConfig.edition, label: "Edition" },
  ];
  return <section className="asy-section asy-about" aria-labelledby="asy-about-title">
    <div className="asy-wrap asy-about-grid">
      <div className="asy-about-copy">
        <SectionHead code="Section 05 · Inside the facility" id="asy-about-title" title="Not every experiment is an accident." />
        <p className="asy-body">{siteConfig.festivalName} is the technology festival of the {siteConfig.departmentName} at {siteConfig.collegeName}, {siteConfig.campus}, {siteConfig.city}. For two days the department turns into a facility of challenges: building, arguing, designing and exploring.</p>
        <p className="asy-body asy-muted">The vision, mission and participation figures will appear here once the organizers publish them.</p>
        <Bubble tail="left" className="asy-about-bubble">Pick a cell. Any cell. Just don’t say you weren’t warned.</Bubble>
      </div>
      <div className="asy-about-art asy-pop">
        <svg viewBox="0 0 400 300" className="asy-corridor" role="img" aria-label="Ink drawing of an empty asylum corridor lined with cell doors, lit by one green lamp">
          <rect width="400" height="300" fill="#19131f" />
          <path d="M0 0 L150 110 H250 L400 0 Z" fill="#231a2b" stroke="#0d0d0d" strokeWidth="5" />
          <path d="M0 300 L150 190 H250 L400 300 Z" fill="#29143b" stroke="#0d0d0d" strokeWidth="5" />
          <path d="M0 0 L150 110 V190 L0 300 Z" fill="#2e2438" stroke="#0d0d0d" strokeWidth="5" />
          <path d="M400 0 L250 110 V190 L400 300 Z" fill="#2e2438" stroke="#0d0d0d" strokeWidth="5" />
          <rect x="150" y="110" width="100" height="80" fill="#0d0d0d" />
          <rect x="185" y="135" width="30" height="55" fill="#1ddd33" opacity=".35" />
          {[[30, 80, 60, 150], [90, 105, 40, 110], [370, 80, 340, 150], [310, 105, 290, 110]].map(([x1, y1, x2, h], i) => <path key={i} d={`M${x1} ${y1} L${x2} ${y1 + (i % 2 ? 12 : 22)} V${y1 + h - 20} L${x1} ${y1 + h}`} fill="#4b1a7a" stroke="#0d0d0d" strokeWidth="4" />)}
          <circle className="asy-lamp" cx="200" cy="30" r="10" fill="#1ddd33" stroke="#0d0d0d" strokeWidth="4" />
          <path d="M200 0 V20" stroke="#0d0d0d" strokeWidth="4" />
          <rect width="400" height="300" fill="url(#asy-hatch)" opacity=".18" />
        </svg>
        <div className="asy-doc">
          <p className="asy-code">Facility record</p>
          <dl>
            <div><dt>College</dt><dd>{siteConfig.collegeName}</dd></div>
            <div><dt>Department</dt><dd>{siteConfig.departmentName}</dd></div>
            <div><dt>Festival</dt><dd>{siteConfig.festivalName}</dd></div>
          </dl>
          <span className="asy-stamp asy-doc-stamp">Classified</span>
        </div>
      </div>
      <ul className="asy-stats">
        {stats.map(s => <li key={s.label} className="asy-pop"><strong className="asy-display">{s.value}</strong><span>{s.label}</span></li>)}
      </ul>
    </div>
  </section>;
}

/* ───────── 06 Cell block ───────── */

function CellBlock() {
  return <section id="asy-events" className="asy-section asy-cells" aria-labelledby="asy-cells-title">
    <div className="asy-wrap">
      <SectionHead code="Section 06 · The cell block" id="asy-cells-title" title="Choose your experiment."
        lead="Every cell contains a different challenge. Choose carefully. Not every experiment is meant for everyone." />
      <p className="asy-notice"><span className="asy-tag asy-tag-red">Preview</span> Event names are from the organizers. Formats, dates, venues and registration will be announced.</p>
      <ul className="asy-card-grid">
        {caseFiles.slice(0, 6).map((file, i) => <li key={file.id} className="asy-pop"><EventCard file={file} index={i} /></li>)}
      </ul>
    </div>
  </section>;
}

/* ───────── 07 Database preview ───────── */

function Database() {
  return <section className="asy-section asy-database" aria-labelledby="asy-db-title">
    <div className="asy-wrap asy-db-grid">
      <div>
        <SectionHead code="Section 07 · Restricted database" id="asy-db-title" title="The complete experiment database"
          lead="Every challenge. Every competition. Every restricted file. The complete list is waiting inside." />
        <BurstLink to={COMIC_EVENTS} className="asy-db-cta">Open all classified files</BurstLink>
      </div>
      <div className="asy-terminal asy-pop">
        <p className="asy-terminal-bar"><span className="asy-led" /> query: count(*) group by category</p>
        <dl className="asy-db-counts">
          <div className="asy-db-total"><dt>Total files</dt><dd className="asy-display">{caseFiles.length}</dd></div>
          {categories.map(category => <div key={category}>
            <dt>{category}<small>{categoryLine[category]}</small></dt>
            <dd className="asy-display">{caseFiles.filter(f => f.category === category).length}</dd>
          </div>)}
        </dl>
      </div>
    </div>
  </section>;
}

/* ───────── 08 Sponsors ───────── */

function Sponsors() {
  const list = sponsors.length ? sponsors : showPlaceholders ? sponsorTierPlaceholders.map((tier, i) => ({ name: `Sponsor ${i + 1}`, tier, logo: "", url: undefined })) : [];
  const [lead, ...rest] = list;
  return <section id="asy-sponsors" className="asy-section asy-sponsors" aria-labelledby="asy-sponsors-title" tabIndex={-1}>
    <div className="asy-wrap">
      <SectionHead code="Section 08 · Authorized partners" id="asy-sponsors-title" title="The people funding the madness" align="center"
        lead="Behind every experiment stands an organization willing to support the chaos." />
      {!sponsors.length && <p className="asy-notice asy-notice-center">
        {showPlaceholders ? <><span className="asy-tag asy-tag-red">Dev placeholder</span> No sponsors have been confirmed. These plaques are visible only on the development server.</> : "Partner announcements are coming."}
      </p>}
      {!list.length && <a className="asy-plaque asy-plaque-invite" href="#asy-contact">
        <span className="asy-plaque-tier asy-code">Vacancy</span>
        <strong>Become an authorized partner</strong>
        <span>Ask the facility about supporting {siteConfig.festivalName}</span>
        <span className="asy-plaque-bolts" aria-hidden="true" />
      </a>}
      {lead && <div className="asy-plaques">
        <Plaque sponsor={lead} main />
        <ul className="asy-plaque-grid">{rest.map((s, i) => <li key={`${s.name}-${i}`} className="asy-pop"><Plaque sponsor={s} /></li>)}</ul>
      </div>}
    </div>
  </section>;
}

function Plaque({ sponsor, main = false }: { sponsor: { name: string; tier: string; logo: string; url?: string }; main?: boolean }) {
  const body = <>
    <span className="asy-plaque-tier asy-code">{sponsor.tier}</span>
    {sponsor.logo ? <img src={sponsor.logo} alt={sponsor.name} loading="lazy" /> : <span className="asy-plaque-placeholder">Logo pending</span>}
    <span className="asy-plaque-bolts" aria-hidden="true" />
  </>;
  const cls = `asy-plaque${main ? " asy-plaque-main" : ""}`;
  return sponsor.url
    ? <a className={cls} href={sponsor.url} target="_blank" rel="noopener noreferrer">{body}<span className="asy-sr"> (opens {sponsor.name} website)</span></a>
    : <div className={cls}>{body}</div>;
}

/* ───────── 09 Personnel ───────── */

function Personnel() {
  const list = personnel.length ? personnel : showPlaceholders ? personnelGroupPlaceholders.map(group => ({ name: "Name pending", role: group, group, photo: "" })) : [];
  return <section id="asy-personnel" className="asy-section asy-personnel" aria-labelledby="asy-personnel-title" tabIndex={-1}>
    <div className="asy-wrap">
      <SectionHead code="Section 09 · Personnel files" id="asy-personnel-title" title="Meet the people running this facility" lead="Someone has to keep the asylum operational." />
      {!personnel.length && <p className="asy-notice">
        {showPlaceholders ? <><span className="asy-tag asy-tag-red">Dev placeholder</span> No team members have been supplied. These ID cards are visible only on the development server.</> : "Personnel files are being prepared and will be published by the organizers."}
      </p>}
      <ul className="asy-id-grid">
        {list.map((p, i) => <li key={`${p.role}-${i}`} className="asy-pop">
          <article className="asy-id">
            <p className="asy-id-top"><span className="asy-code">ID-{String(i + 1).padStart(3, "0")}</span><span className="asy-id-stamp">Authorized personnel</span></p>
            <div className="asy-id-photo">{p.photo ? <img src={p.photo} alt={`Portrait of ${p.name}`} loading="lazy" /> : <span aria-hidden="true"><GrinMark /></span>}</div>
            <div className="asy-id-info">
              <h3>{p.name}</h3>
              <p>{p.role}</p>
              <p className="asy-code">{p.group}</p>
            </div>
          </article>
        </li>)}
      </ul>
    </div>
  </section>;
}

/* ───────── 10 Contact ───────── */

function contactValue(block: ContactBlock) {
  if (!block.value) return <Pending>{block.placeholder}</Pending>;
  if (block.kind === "email") return <a href={`mailto:${block.value}`}>{block.value}</a>;
  if (block.kind === "phone") return <a href={`tel:${block.value.replace(/\s+/g, "")}`}>{block.value}</a>;
  if (block.kind === "url") return <a href={block.value} target="_blank" rel="noopener noreferrer">{block.value}</a>;
  return block.value;
}

type Field = "name" | "email" | "phone" | "subject" | "message";
type FormState = { status: "idle" | "sending" | "sent" | "error" | "offline"; message: string };

function Contact() {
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
      setState({ status: "offline", message: "Not sent. The transmission line is not connected yet, so this static site cannot deliver messages. Please use the contact details above once they are published." });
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
      {props.textarea ? <textarea rows={5} {...common} /> : <input type={props.type ?? "text"} {...common} />}
      {error && <p id={`${id}-${name}-error`} className="asy-field-error">{error}</p>}
    </div>;
  };

  return <section id="asy-contact" className="asy-section asy-contact" aria-labelledby="asy-contact-title" tabIndex={-1}>
    <div className="asy-wrap">
      <SectionHead code="Section 10 · Communication center" id="asy-contact-title" title="Lost? Confused? Contact the facility." lead="Every question has an answer. Every visitor has a contact point." />
      <div className="asy-contact-grid">
        <ul className="asy-contact-list">
          {contactBlocks.map(block => <li key={block.label} className="asy-pop">
            {block.kind === "phone" ? <Phone aria-hidden="true" size={20} /> : <Mail aria-hidden="true" size={20} />}
            <div><p className="asy-code">{block.label}</p><p>{contactValue(block)}</p></div>
          </li>)}
        </ul>
        <form className="asy-form asy-pop" noValidate onSubmit={event => void submit(event)} aria-describedby={`${id}-status`}>
          <p className="asy-terminal-bar"><span className="asy-led" /> Secure channel · transmission form</p>
          <div className="asy-form-fields">
            {field("name", "Full name", { required: true, autoComplete: "name" })}
            {field("email", "Email address", { type: "email", required: true, autoComplete: "email" })}
            {field("phone", "Phone number", { type: "tel", autoComplete: "tel" })}
            {field("subject", "Subject", { required: true })}
            {field("message", "Message", { required: true, textarea: true })}
          </div>
          <button type="submit" className="asy-btn asy-btn-red" disabled={sending} aria-disabled={sending}><Send aria-hidden="true" size={18} /> {sending ? "Sending…" : "Send transmission"}</button>
          <p id={`${id}-status`} role="status" aria-live="polite" className={`asy-form-status asy-form-${state.status}`}>{state.message}</p>
        </form>
      </div>
    </div>
  </section>;
}

/* ───────── 11 Venue ───────── */

function Venue() {
  const rows: [string, string | null][] = [
    ["Institution", siteConfig.collegeName],
    ["Department", siteConfig.departmentName],
    ["Area", siteConfig.campus],
    ["City", siteConfig.city],
    ["District", siteConfig.district],
    ["State", siteConfig.state],
    ["Country", siteConfig.country],
    ["Postal code", siteConfig.postalCode],
    ["Parking", siteConfig.parking],
    ["Entry", siteConfig.entryInstructions],
    ["Event-day directions", siteConfig.directions],
  ];
  return <section className="asy-section asy-venue" aria-labelledby="asy-venue-title">
    <div className="asy-wrap asy-venue-grid">
      <div className="asy-venue-info">
        <SectionHead code="Section 11 · Locate the facility" id="asy-venue-title" title="Find your way into the asylum" />
        <dl className="asy-address">
          {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value ?? <Pending />}</dd></div>)}
        </dl>
        <a className="asy-btn asy-btn-red asy-directions" href={directionsUrl} target="_blank" rel="noopener noreferrer"><Navigation aria-hidden="true" size={20} /> Get directions<span className="asy-sr"> (opens Google Maps)</span></a>
      </div>
      <figure className="asy-map asy-pop">
        <iframe title={`Map showing ${siteConfig.collegeName}, ${siteConfig.campus}`} src={mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        <figcaption><MapPin aria-hidden="true" size={16} /> {siteConfig.collegeName}, {siteConfig.campus}</figcaption>
      </figure>
    </div>
  </section>;
}

/* ───────── 12 Final CTA ───────── */

function FinalWarning() {
  return <section className="asy-section asy-final" aria-labelledby="asy-final-title">
    <div className="asy-wrap">
      <div className="asy-cover asy-pop">
        <span className="asy-stamp asy-cover-issue">Issue #{siteConfig.edition.padStart(2, "0")} · Final page</span>
        <GrinMark className="asy-cover-grin" />
        <h2 id="asy-final-title" className="asy-display">The doors won’t stay open forever.</h2>
        <p className="asy-body">Your admission to the asylum is waiting. Choose your challenge and become part of the story.</p>
        <div className="asy-hero-actions">
          {siteConfig.registrationUrl
            ? <BurstLink href={siteConfig.registrationUrl}>Register now</BurstLink>
            : <p className="asy-closed"><span className="asy-led asy-led-red" /> Registration opens when the programme is published.</p>}
          <PageLink className="asy-btn asy-btn-ghost" to={COMIC_EVENTS}>Explore all events <ArrowUpRight aria-hidden="true" size={20} /></PageLink>
        </div>
        <span className="asy-sfx asy-cover-sfx" aria-hidden="true">KNOCK KNOCK</span>
      </div>
    </div>
  </section>;
}
