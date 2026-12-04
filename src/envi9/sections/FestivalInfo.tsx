import { useState } from "react";
import { MapPin } from "lucide-react";
import { BrandMark } from "../components/BrandMark";
import { EventQRModal } from "../components/EventQRModal";
import { events } from "../data/events";
import type { Envi9Event } from "../data/types";

export function FestivalInfo() {
  const [selectedEvent, setSelectedEvent] = useState<Envi9Event | null>(null);
  return <footer id="info" className="info">
    <section id="event-files" className="wrap footer-event-files" aria-labelledby="footer-events-title">
      <div className="footer-event-heading"><div><p className="kicker"><span className="pink-rule"/> THE EVENT FILES</p><h2 id="footer-events-title">All seven events.</h2></div><p>Open a file for details; registration information will appear when confirmed.</p></div>
      <div className="footer-event-grid">{(events as Envi9Event[]).map((event, index) =>
        <button className={`footer-event-card${index === 0 ? " footer-event-card-featured" : ""}`} type="button" key={event.id} onClick={() => setSelectedEvent(event)} aria-label={`View ${event.title} event details`}>
          <span className="footer-event-number">{String(index + 1).padStart(2, "0")}</span><span className="footer-event-content"><small>{index === 0 ? "MAIN EVENT / BUILD" : `${event.category.toUpperCase()} / EVENT FILE`}</small><strong>{event.title}</strong><span>{event.preview ? "Details and registration to be announced" : "View details and registration"}</span></span><span className="footer-event-arrow" aria-hidden="true">↗</span>
        </button>,
      )}</div>
    </section>
    <div className="wrap footer-callout">THE GATES<br/><em>ARE OPEN.</em><span>THE NEXT MOVE IS YOURS.</span></div>
    <div id="location" className="wrap info-grid">
      <div><p className="kicker"><span className="pink-rule"/> THE REAL-WORLD LOCATION</p>
        <h2 className="section-title">Find us in <em>Devagiri.</em></h2></div>
      <address><strong>Department of Computer Science</strong><br/>St. Joseph’s College (Autonomous)<br/>Devagiri, Calicut, Kerala<br/>
        <a className="map-link" href="https://www.google.com/maps/search/?api=1&query=St.+Joseph%27s+College+Devagiri+Calicut"><MapPin size={15}/>Find the college on Maps</a></address>
    </div>
    <div className="wrap footer-base"><a href="#top" aria-label="Envi 9 home"><BrandMark/></a><a href="#top">Back to top</a></div>
    <EventQRModal event={selectedEvent} onClose={() => setSelectedEvent(null)}/>
  </footer>;
}
