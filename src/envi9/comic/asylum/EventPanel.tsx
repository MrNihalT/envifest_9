import { PageLink } from "./link";
import { dayLabel, known, statusLabel, type CaseFile } from "./eventModel";
import { eventPath } from "./routes";
import { CellDoor } from "./ui";
import { Backdrop, Caption, Panel, Sfx } from "./Panels";
import type { EventLayout } from "./eventLayouts";
import { eventArt } from "./art";

/** A comic cell for one event: villain art (or a drawn cell door), category caption, hover speech bubble. */
export function EventPanel({ file, layout, lead = false, headingLevel = 3 }: { file: CaseFile; layout: EventLayout; lead?: boolean; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const art = eventArt[file.id];
  const day = dayLabel(file);
  const time = known(file.time);
  const venue = known(file.venue);
  const meta = !day && !time && !venue ? "Date, time & venue: pending" : [day, time, venue].filter(Boolean).join(" · ");
  return <Panel as="article" id={`cb-file-${file.id}`} span={layout.span} shape={layout.shape} tilt={layout.tilt} enter={layout.enter} tone={file.number % 2 ? "night" : "deep"} bleed interactive num={file.code} className={`cb-event${lead ? " cb-event-lead" : ""}`}
    overlay={<>
      <Caption tone="green" className="cb-event-cat">{file.category} · {file.kind}</Caption>
      <div className="cb-event-reveal" aria-hidden="true"><span className="cb-event-meta">{meta}</span><span>{file.preview ? "Format and participation details will be announced." : file.description}</span></div>
      {lead && <Sfx className="cb-sfx-pop cb-sfx-main">Main event!</Sfx>}
    </>}>
    {art ? <Backdrop src={art.src} pos={art.pos} className="cb-bg-event" /> : <CellDoor number={file.number} label="" tone={file.number % 2 ? "purple" : "paper"} />}
    <div className="cb-event-text">
      <Heading className="cb-event-title"><PageLink className="cb-stretch" to={eventPath(file.slug)}>{file.title}<span className="asy-sr">: {meta}. {statusLabel[file.status]}. Open the case file.</span></PageLink></Heading>
      <p className="cb-event-foot" aria-hidden="true"><span className={`cb-stamp cb-stamp-${file.status}`}>{statusLabel[file.status]}</span><span className="cb-event-open">Open the case file</span></p>
    </div>
  </Panel>;
}
