import { useId, useMemo, useState } from "react";
import { ArrowLeft, Search, X } from "lucide-react";
import { PageLink } from "./link";
import { EventCard } from "./EventCard";
import { caseFiles, categories, dayLabel, findCase, known, statusLabel, type CaseFile, type Status } from "./eventModel";
import { siteConfig } from "./data/siteConfig";
import { COMIC_EVENTS, homeSection } from "./routes";
import { CellDoor, GrinMark, Pending, StatusTag } from "./ui";
import { eventArt } from "./art";

type Sort = "date" | "alpha" | "category";
const statuses = (Object.keys(statusLabel) as Status[]).filter(s => caseFiles.some(f => f.status === s));

const sorters: Record<Sort, (a: CaseFile, b: CaseFile) => number> = {
  date: (a, b) => (a.day ?? 99) - (b.day ?? 99) || a.number - b.number,
  alpha: (a, b) => a.title.localeCompare(b.title),
  category: (a, b) => a.category.localeCompare(b.category) || a.title.localeCompare(b.title),
};

/** /comic/events: the complete database with search, category and status filters, and sorting. */
export function EventsDirectory() {
  const id = useId();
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

  return <section className="asy-section asy-directory" aria-labelledby="asy-dir-title">
    <div className="asy-wrap">
      <header className="asy-dir-head">
        <p className="asy-code">Classified experiment database · {siteConfig.festivalName}</p>
        <h1 id="asy-dir-title" className="asy-display">All experiments. One facility.</h1>
        <p className="asy-lead">Browse the complete database of challenges, competitions, workshops and activities scheduled inside the asylum.</p>
        <dl className="asy-dir-stats">
          <div><dt>Total files</dt><dd>{caseFiles.length}</dd></div>
          <div><dt>Edition</dt><dd>{siteConfig.festivalName}</dd></div>
          <div><dt>Database status</dt><dd><span className="asy-led" /> {caseFiles.every(f => f.preview) ? "Preview records" : "Live"}</dd></div>
        </dl>
      </header>

      <div className="asy-filters" role="search" aria-label="Filter events">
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

      <p className="asy-result-count" role="status" aria-live="polite">{results.length} of {caseFiles.length} files shown</p>

      {results.length
        ? <ul className="asy-card-grid">{results.map((file, i) => <li key={file.id}><EventCard file={file} index={i} headingLevel={2} /></li>)}</ul>
        : <div className="asy-empty">
            <GrinMark className="asy-empty-grin" />
            <p className="asy-display">No records found</p>
            <p>Try changing your search parameters.</p>
            <button type="button" className="asy-btn asy-btn-red" onClick={clear}>Clear filters</button>
          </div>}
    </div>
  </section>;
}

/** /comic/events/:slug: the case-file view for one event. Unknown slugs show a not-found file. */
export function EventCaseFile({ slug }: { slug: string }) {
  const file = findCase(slug);
  if (!file) return <section className="asy-section asy-directory" aria-labelledby="asy-missing-title">
    <div className="asy-wrap asy-empty">
      <GrinMark className="asy-empty-grin" />
      <h1 id="asy-missing-title" className="asy-display">File not found</h1>
      <p>No experiment is filed under “{slug}”.</p>
      <PageLink className="asy-btn asy-btn-red" to={COMIC_EVENTS}>Back to the database</PageLink>
    </div>
  </section>;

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

  return <article className="asy-section asy-casefile" aria-labelledby="asy-case-title">
    <div className="asy-wrap">
      <PageLink className="asy-back" to={COMIC_EVENTS}><ArrowLeft aria-hidden="true" size={18} /> All classified files</PageLink>
      <div className="asy-case-grid">
        <div className="asy-case-poster">
          {eventArt[file.id] ? <img className="asy-event-photo" src={eventArt[file.id].src} alt="" aria-hidden="true" loading="lazy" decoding="async" style={{ objectPosition: eventArt[file.id].pos }} /> : <CellDoor number={file.number} label={file.category} tone={file.number % 2 ? "purple" : "paper"} />}
          <span className="asy-stamp asy-case-stamp">{file.preview ? "Preview record" : "Approved"}</span>
        </div>
        <div className="asy-case-main">
          <p className="asy-code">Case file {file.code} · {file.category}</p>
          <h1 id="asy-case-title" className="asy-display">{file.title}</h1>
          <StatusTag status={file.status} />
          <p className="asy-body asy-case-lead">{file.preview ? "The organizers will announce the format, objectives, rules and registration for this event soon." : file.description}</p>
          {file.status === "open" && file.registrationUrl
            ? <a className="asy-btn asy-btn-red asy-btn-big" href={file.registrationUrl}>Register for {file.title}</a>
            : <p className="asy-closed"><span className="asy-led asy-led-red" /> {file.status === "completed" ? "This event has finished." : "Registration is not open for this event yet."}</p>}
        </div>
      </div>

      <div className="asy-case-sections">
        <section className="asy-doc-panel" aria-labelledby="asy-case-facts">
          <h2 id="asy-case-facts" className="asy-panel-title">Facts on file</h2>
          <dl className="asy-address">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value ?? <Pending />}</dd></div>)}</dl>
        </section>
        <section className="asy-doc-panel" aria-labelledby="asy-case-objectives">
          <h2 id="asy-case-objectives" className="asy-panel-title">Objectives</h2>
          {file.objectives?.length ? <ul className="asy-list">{file.objectives.map(o => <li key={o}>{o}</li>)}</ul> : <p><Pending>To be published</Pending></p>}
          <h2 className="asy-panel-title">Eligibility</h2>
          <p>{file.eligibility ?? <Pending>To be published</Pending>}</p>
        </section>
        <section className="asy-doc-panel" aria-labelledby="asy-case-rules">
          <h2 id="asy-case-rules" className="asy-panel-title">Rules and regulations</h2>
          {rules.length ? <ol className="asy-list">{rules.map(r => <li key={r}>{r}</li>)}</ol> : <p><Pending>Rules will be published with the programme</Pending></p>}
        </section>
        <section className="asy-doc-panel" aria-labelledby="asy-case-contact">
          <h2 id="asy-case-contact" className="asy-panel-title">Organizer and contact</h2>
          <dl className="asy-address">
            <div><dt>Organizer</dt><dd>{file.organizer ?? <Pending />}</dd></div>
            <div><dt>Contact</dt><dd>{file.contact ?? <Pending />}</dd></div>
          </dl>
          <PageLink className="asy-inline-link" to={homeSection("asy-contact")}>General contact center</PageLink>
        </section>
      </div>

      {related.length > 0 && <section className="asy-related" aria-labelledby="asy-related-title">
        <h2 id="asy-related-title" className="asy-display">Related experiments</h2>
        <ul className="asy-card-grid">{related.map((r, i) => <li key={r.id}><EventCard file={r} index={i} /></li>)}</ul>
      </section>}
    </div>
  </article>;
}
