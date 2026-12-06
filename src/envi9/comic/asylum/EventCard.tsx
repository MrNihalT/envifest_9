import type { CSSProperties } from "react";
import { ArrowUpRight, Users } from "lucide-react";
import { PageLink } from "./link";
import { dayLabel, known, type CaseFile } from "./eventModel";
import { eventPath } from "./routes";
import { eventArt } from "./art";
import { CellDoor, Pending, StatusTag } from "./ui";

const tilts = [-1.2, 0.8, -0.6, 1.4, -1, 0.6];

/** A cell-door case file. The whole card is one link to the event's case file page. */
export function EventCard({ file, index, headingLevel = 3 }: { file: CaseFile; index: number; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const tone = index % 2 ? "paper" : "purple";
  const time = known(file.time);
  const venue = known(file.venue);
  const day = dayLabel(file);
  return <article className={`asy-card asy-card-${tone}`} style={{ "--tilt": `${tilts[index % tilts.length]}deg` } as CSSProperties}>
    <div className="asy-card-art">
      {eventArt[file.id] ? <img className="asy-event-photo" src={eventArt[file.id].src} alt="" aria-hidden="true" loading="lazy" decoding="async" style={{ objectPosition: eventArt[file.id].pos }} /> : <CellDoor number={file.number} label={file.category} tone={tone} />}
      <span className="asy-card-granted" aria-hidden="true">Access granted</span>
    </div>
    <div className="asy-card-body">
      <p className="asy-card-tags"><span className="asy-tag">{file.category}</span><span className="asy-code">{file.code}</span></p>
      <Heading className="asy-card-title asy-display">
        <PageLink className="asy-card-link" to={eventPath(file.slug)}>{file.title}</PageLink>
      </Heading>
      <p className="asy-card-desc">{file.preview ? "Format and participation details will be announced by the organizers." : file.description}</p>
      {!day && !time && !venue && !file.participation
        ? <p className="asy-meta-pending">Date, time, venue and entry: pending</p>
        : <dl className="asy-meta">
        <div><dt>Date</dt><dd>{day ?? <Pending />}</dd></div>
        <div><dt>Time</dt><dd>{time ?? <Pending />}</dd></div>
        <div><dt>Venue</dt><dd>{venue ?? <Pending />}</dd></div>
        <div><dt><Users aria-hidden="true" size={14} /> Entry</dt><dd>{file.participation ? `${file.participation}${file.teamSize ? ` · ${file.teamSize}` : ""}` : <Pending />}</dd></div>
      </dl>}
      <div className="asy-card-foot">
        <StatusTag status={file.status} />
        <span className="asy-card-more" aria-hidden="true">Case file <ArrowUpRight size={16} /></span>
      </div>
      {file.status === "open" && file.registrationUrl && <a className="asy-btn asy-btn-red asy-card-register" href={file.registrationUrl}>Register<span className="asy-sr"> for {file.title}</span></a>}
    </div>
  </article>;
}
