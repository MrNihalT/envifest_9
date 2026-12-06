import { useId, useMemo, useRef, useState } from "react";
import { Lightbox } from "./Lightbox";
import { ArrowLeft, Maximize2, Search, X } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PageLink } from "./link";
import { caseFiles, categories, dayLabel, findCase, known, statusLabel, type CaseFile, type Status } from "./eventModel";
import { siteConfig } from "./data/siteConfig";
import { COMIC_EVENTS, homeSection } from "./routes";
import { CellDoor, GrinMark, Pending, StatusTag } from "./ui";
import { eventArt, eventPoster, posterOriginal } from "./art";
import { Backdrop, Caption, ComicPage, Panel, Sfx } from "./Panels";
import { EventPanel } from "./EventPanel";
import { flowLayout } from "./eventLayouts";
import { ComicProgress } from "./ComicNav";
import { useComicMotion, useLenisRef } from "./comicHooks";
import "./comic-book.css";

type Sort = "date" | "alpha" | "category";
const statuses = (Object.keys(statusLabel) as Status[]).filter(s => caseFiles.some(f => f.status === s));

const sorters: Record<Sort, (a: CaseFile, b: CaseFile) => number> = {
  date: (a, b) => (a.day ?? 99) - (b.day ?? 99) || a.number - b.number,
  alpha: (a, b) => a.title.localeCompare(b.title),
  category: (a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title),
};

/** /comic/events: the complete database as a two-page comic: the search console, then the case-file cells. */
export function EventsDirectory() {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useLenisRef();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [status, setStatus] = useState<Status | "any">("any");
  const [sort, setSort] = useState<Sort>("date");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return caseFiles
      .filter(f => category === "All" || f.category === category)
      .filter(f => status === "any" || f.status === status)
      .filter(f => !q || [f.title, f.description, f.category, f.kind, f.code].some(text => text.toLowerCase().includes(q)))
      .sort(sorters[sort]);
  }, [query, category, status, sort]);

  const filtered = query || category !== "All" || status !== "any";
  const clear = () => { setQuery(""); setCategory("All"); setStatus("any"); };

  useComicMotion(root, lenisRef);

  // Filtering: cells that were not on the page before shuffle in; the page is re-measured for the triggers below it.
  const resultsKey = results.map(f => f.id).join(",");
  const shown = useRef(new Set(results.map(f => f.id)));
  useGSAP(() => {
    const fresh = results.filter(f => !shown.current.has(f.id)).map(f => document.getElementById(`cb-file-${f.id}`)).filter(Boolean);
    shown.current = new Set(results.map(f => f.id));
    ScrollTrigger.refresh();
    if (!fresh.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(fresh, { opacity: 0, scale: .82, rotate: -5, duration: .45, stagger: .05, ease: "back.out(1.8)", clearProps: "transform,opacity" });
  }, { dependencies: [resultsKey], scope: root });

  return <div ref={root} className="cb-book cb-book-db">
    <ComicProgress chapters={["The database", "The case files"]} lenisRef={lenisRef} />

    <ComicPage number={1} title="The database" labelledBy="asy-dir-title" next="The files are stacked on the next page…" className="cb-page-db">
      <Panel span={{ c: 7, r: 4, tc: 12, mc: 6, mr: 4 }} shape="slant-r" tone="red" num="A" tilt={-.6} enter="left" className="cb-dir-title"
        overlay={<Sfx className="cb-sfx-pop cb-dir-sfx">Files!</Sfx>}>
        <p className="cb-dir-code">Classified experiment database · {siteConfig.festivalName}</p>
        <h1 id="asy-dir-title" className="cb-panel-title cb-panel-title-xl">All experiments. One facility.</h1>
        <p className="cb-narration cb-narration-light">Browse the complete database of challenges, competitions, workshops and activities scheduled inside the asylum.</p>
        <dl className="cb-db-counts cb-dir-stats">
          <div className="cb-db-total"><dt>Total files</dt><dd>{caseFiles.length}</dd></div>
          <div><dt>Edition</dt><dd>{siteConfig.festivalName}</dd></div>
          <div><dt>Database</dt><dd className="cb-dir-live"><span className="asy-led" /> {caseFiles.every(f => f.preview) ? "Preview" : "Live"}</dd></div>
        </dl>
      </Panel>
      <Panel span={{ c: 5, r: 4, tc: 12, tr: 3, mc: 6, mr: 3 }} shape="wedge-t" tone="ink" tilt={.8} enter="iris" bleed className="cb-dir-art"
        overlay={<Caption tone="paper" className="cb-dir-art-cap">Somewhere inside, a filing cabinet creaks open…</Caption>}>
        <Backdrop src="/arkham-hall-cinematic.png" pos="50% 45%" drift />
      </Panel>
      <Panel span={{ c: 12, r: 3, mc: 6, mr: 6 }} shape="rect" tone="night" num="B" enter="up" className="cb-dir-console"
        overlay={<Caption tone="green" className="cb-dir-console-cap">Search terminal · authorised staff only</Caption>}>
        <div className="asy-filters cb-filters" role="search" aria-label="Filter events">
          <div className="asy-search">
            <label htmlFor={`${id}-q`} className="asy-code">Search the files</label>
            <div className="asy-search-box">
              <Search aria-hidden="true" size={20} />
              <input id={`${id}-q`} type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Title, category or code (EXP-01)" />
            </div>
          </div>
          <fieldset className="asy-chips">
            <legend className="asy-code">Category</legend>
            {["All", ...categories].map(c => <button key={c} type="button" className="asy-chip" aria-pressed={category === c} onClick={() => setCategory(c)}>
              {c}<span className="asy-chip-count">{c === "All" ? caseFiles.length : caseFiles.filter(f => f.category === c).length}</span>
            </button>)}
          </fieldset>
          <div className="asy-filter-row">
            <div className="asy-select">
              <label htmlFor={`${id}-status`} className="asy-code">Status</label>
              <select id={`${id}-status`} value={status} onChange={e => setStatus(e.target.value as Status | "any")}>
                <option value="any">Any status</option>
                {statuses.map(s => <option key={s} value={s}>{statusLabel[s]}</option>)}
              </select>
            </div>
            <div className="asy-select">
              <label htmlFor={`${id}-sort`} className="asy-code">Sort by</label>
              <select id={`${id}-sort`} value={sort} onChange={e => setSort(e.target.value as Sort)}>
                <option value="date">Event date</option>
                <option value="alpha">Alphabetical</option>
                <option value="category">Category</option>
              </select>
            </div>
            <button type="button" className="asy-btn asy-btn-ghost asy-clear" onClick={clear} disabled={!filtered}><X aria-hidden="true" size={18} /> Clear filters</button>
          </div>
        </div>
      </Panel>
    </ComicPage>

    <ComicPage number={2} title="The case files" labelledBy="asy-dir-results" turn="slide-l" next="Pick a cell. Open the file. If you dare." className="cb-page-files">
      <Panel span={{ c: 12, r: 1, mc: 6, mr: 1 }} shape="rect" tone="paper" enter="wipe-l" className="cb-dir-count">
        <h2 id="asy-dir-results" className="cb-panel-title">Case files on record</h2>
        <p className="cb-dir-count-text" role="status" aria-live="polite">{results.length} of {caseFiles.length} files shown</p>
      </Panel>
      {results.length
        ? results.map((file, i) => <EventPanel key={file.id} file={file} layout={flowLayout(i, results.length)} lead={i === 0 && !filtered} />)
        : <Panel span={{ c: 12, r: 4, mc: 6, mr: 5 }} shape="jag-r" tone="ink" enter="zoom" className="cb-dir-empty"
            overlay={<Sfx className="cb-sfx-pop cb-dir-empty-sfx">Nothing!</Sfx>}>
            <GrinMark className="asy-empty-grin" />
            <p className="cb-panel-title">No records found</p>
            <p className="cb-narration cb-narration-light">Try changing your search parameters.</p>
            <button type="button" className="asy-btn asy-btn-red" onClick={clear}>Clear filters</button>
          </Panel>}
    </ComicPage>
  </div>;
}

/** /comic/events/:slug: one case file as a short comic. Unknown slugs show a not-found page. */
export function EventCaseFile({ slug }: { slug: string }) {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useLenisRef();
  const [posterOpen, setPosterOpen] = useState(false);
  const file = findCase(slug);
  useComicMotion(root, lenisRef);

  if (!file) return <div ref={root} className="cb-book cb-book-case">
    <ComicPage number={1} title="File not found" labelledBy="asy-missing-title">
      <Panel span={{ c: 12, r: 4, mc: 6, mr: 5 }} shape="jag-r" tone="ink" enter="zoom" className="cb-dir-empty"
        overlay={<Sfx className="cb-sfx-pop cb-dir-empty-sfx">Missing!</Sfx>}>
        <GrinMark className="asy-empty-grin" />
        <h1 id="asy-missing-title" className="cb-panel-title cb-panel-title-xl">File not found</h1>
        <p className="cb-narration cb-narration-light">No experiment is filed under “{slug}”.</p>
        <PageLink className="asy-btn asy-btn-red" to={COMIC_EVENTS}>Back to the database</PageLink>
      </Panel>
    </ComicPage>
  </div>;

  const art = eventArt[file.id];
  const related = caseFiles.filter(f => f.id !== file.id && f.category === file.category).concat(caseFiles.filter(f => f.id !== file.id && f.category !== file.category)).slice(0, 3);
  const rules = file.rules.filter(rule => !/will be announced/i.test(rule));
  const facts: [string, string | null][] = [
    ["Category", file.category],
    ["Format", file.kind],
    ["Participation", file.participation ?? null],
    ["Team size", file.teamSize ?? null],
    ["Date", dayLabel(file)],
    ["Time", known(file.time)],
    ["Venue", known(file.venue)],
    ["Fee", known(file.fee)],
    ["Registration deadline", file.registrationDeadline ?? null],
  ];
  const chapters = ["The case file", "The evidence", ...(related.length ? ["Related files"] : [])];

  return <div ref={root} className="cb-book cb-book-case">
    <ComicProgress chapters={chapters} lenisRef={lenisRef} />

    <ComicPage as="article" number={1} title={`Case file ${file.code}`} labelledBy="asy-case-title" next="The evidence is laid out on the next page…">
      <p className="cb-case-crumb"><PageLink className="asy-back" to={COMIC_EVENTS}><ArrowLeft aria-hidden="true" size={18} /> All classified files</PageLink></p>
      <Panel span={{ c: 5, r: 6, tc: 6, tr: 6, mc: 6, mr: 6 }} shape="kite" tone={file.number % 2 ? "deep" : "night"} tilt={-.8} num={file.code} bleed enter="iris" className="cb-case-poster"
        overlay={<>
          <span className="asy-stamp cb-case-stamp" aria-hidden="true">{file.preview ? "Preview record" : "Approved"}</span>
          <Sfx className="cb-sfx-pop cb-case-sfx">Classified!</Sfx>
        </>}>
        {art ? <Backdrop src={art.src} pos={art.pos} drift eager /> : <CellDoor number={file.number} label={file.category} tone={file.number % 2 ? "purple" : "paper"} />}
      </Panel>
      <Panel span={{ c: 7, r: 6, tc: 6, tr: 6, mc: 6, mr: 6 }} shape="slant-l" tone="paper" tilt={.6} num="A" enter="right" className="cb-case-main"
        overlay={<Caption tone="ink" className="cb-case-cap">Subject: {file.category} · {file.kind}</Caption>}>
        <p className="cb-dir-code">Case file {file.code} · {file.category}</p>
        <h1 id="asy-case-title" className="cb-panel-title cb-panel-title-xl">{file.title}</h1>
        <StatusTag status={file.status} />
        <p className="cb-narration">{file.preview ? "The organizers will announce the format, objectives, rules and registration for this event soon." : file.description}</p>
        {file.status === "open" && file.registrationUrl
          ? <a className="asy-btn asy-btn-red asy-btn-big" href={file.registrationUrl}>Register for {file.title}</a>
          : <p className="asy-closed cb-case-closed"><span className="asy-led asy-led-red" /> {file.status === "completed" ? "This event has finished." : "Registration is not open for this event yet."}</p>}
      </Panel>
    </ComicPage>

    <ComicPage number={2} title="The evidence" labelledBy="asy-case-facts" turn="unfold" horizontal next={related.length ? "Other files mention the same suspects…" : undefined} className="cb-page-evidence">
      {eventPoster[file.id] && <Panel as="figure" span={{ c: 5, r: 5, tc: 12, mc: 6, mr: 5 }} shape="torn" tone="ink" tilt={-1.2} bleed enter="drop" className="cb-case-poster-panel"
        overlay={<>
          <span className="cb-tape cb-poster-tape cb-poster-tape-l" aria-hidden="true" />
          <span className="cb-tape cb-poster-tape cb-poster-tape-r" aria-hidden="true" />
          <Caption tone="paper" className="cb-poster-cap">Exhibit A · the official poster</Caption>
        </>}>
        <button type="button" className="cb-poster-window cb-poster-btn" onClick={() => setPosterOpen(true)} aria-haspopup="dialog">
          <img src={eventPoster[file.id]} alt={`${file.title} event poster for ${siteConfig.festivalName}`} loading="lazy" decoding="async" width={900} height={1200} />
          <span className="cb-poster-zoom" aria-hidden="true"><Maximize2 size={16} /><span className="cb-poster-zoom-text">View full poster</span></span>
          <span className="asy-sr">: open the full poster</span>
        </button>
      </Panel>}
      <Panel as="section" labelledBy="asy-case-facts" span={{ c: 7, r: 5, tc: 12, mc: 6, mr: 6 }} shape="wedge-t" tone="paper" num="1" tilt={-.5} enter="left" className="cb-case-doc cb-case-facts">
        <h2 id="asy-case-facts" className="cb-panel-title">Facts on file</h2>
        <dl className="asy-address">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value ?? <Pending />}</dd></div>)}</dl>
      </Panel>
      <Panel as="section" labelledBy="asy-case-objectives" span={{ c: eventPoster[file.id] ? 4 : 5, r: 5, tc: 6, mc: 6, mr: 5 }} shape="lean" tone="purple" num="2" tilt={.7} enter="drop" className="cb-case-doc cb-case-dark">
        <h2 id="asy-case-objectives" className="cb-panel-title">Objectives</h2>
        {file.objectives?.length ? <ul className="asy-list">{file.objectives.map(o => <li key={o}>{o}</li>)}</ul> : <p><Pending>To be published</Pending></p>}
        <h2 className="cb-panel-title">Eligibility</h2>
        <p>{file.eligibility ?? <Pending>To be published</Pending>}</p>
      </Panel>
      <Panel as="section" labelledBy="asy-case-rules" span={{ c: eventPoster[file.id] ? 4 : 6, r: 5, tc: 6, mc: 6, mr: 5 }} shape="jag-l" tone="ink" num="3" tilt={-.4} enter="zoom" className="cb-case-doc cb-case-dark"
        overlay={<Sfx className="cb-sfx-pop cb-case-rules-sfx">No cheating!</Sfx>}>
        <h2 id="asy-case-rules" className="cb-panel-title">Rules and regulations</h2>
        {rules.length ? <ol className="asy-list">{rules.map(r => <li key={r}>{r}</li>)}</ol> : <p><Pending>Rules will be published with the programme</Pending></p>}
      </Panel>
      <Panel as="section" labelledBy="asy-case-contact" span={{ c: eventPoster[file.id] ? 4 : 6, r: 5, tc: 12, mc: 6, mr: 5 }} shape="slant-r" tone="paper" num="4" tilt={.5} enter="right" className="cb-case-doc">
        <h2 id="asy-case-contact" className="cb-panel-title">Organizer and contact</h2>
        <dl className="asy-address">
          <div><dt>Organizer</dt><dd>{file.organizer ?? <Pending />}</dd></div>
          <div><dt>Contact</dt><dd>{file.contact ?? <Pending />}</dd></div>
        </dl>
        <PageLink className="asy-inline-link" to={homeSection("asy-contact")}>General contact center</PageLink>
      </Panel>
    </ComicPage>

    {eventPoster[file.id] && <Lightbox label={`${file.title} poster viewer`} className="asy-lightbox-poster" index={posterOpen ? 0 : null} onChange={() => {}} onClose={() => setPosterOpen(false)}
      items={[{ src: posterOriginal(eventPoster[file.id]), original: posterOriginal(eventPoster[file.id]), alt: `${file.title} event poster for ${siteConfig.festivalName}`, caption: `${file.title} poster`, year: "Official poster", category: file.category }]} />}

    {related.length > 0 && <ComicPage number={3} title="Related experiments" labelledBy="asy-related-title" turn="ink" className="cb-page-related">
      <Panel span={{ c: 12, r: 1, mc: 6, mr: 1 }} shape="jag-r" tone="purple" enter="wipe-r" className="cb-dir-count">
        <h2 id="asy-related-title" className="cb-panel-title">Related experiments</h2>
      </Panel>
      {related.map((r, i) => <EventPanel key={r.id} file={r} layout={flowLayout(i, related.length)} />)}
    </ComicPage>}
  </div>;
}
