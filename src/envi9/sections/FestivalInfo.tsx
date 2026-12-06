import { useState } from "react";
import { MapPin } from "lucide-react";
import { BrandMark } from "../components/BrandMark";
import { EventQRModal } from "../components/EventQRModal";
import jokerArtwork from "../assets/joker-playing-card.jpg";
import { events } from "../data/events";
import type { Envi9Event } from "../data/types";

// Text suits stay crisp at small sizes; the icon versions read as near-identical blobs.
const categorySuits: Record<Envi9Event["category"], string> = { Build: "♠", Battle: "♥", Create: "♦", Explore: "♣" };
const allEvents = events as Envi9Event[];

// Card art from public/envi9/cardImages (served at /cardImages). Focus keeps each face in frame.
const cardArt: Record<string, { src: string; focus: string }> = {
  "star-of-envi": { src: "/cardImages/harley.jpg", focus: "50% 38%" },
  "escape-room": { src: "/cardImages/riddler.jpg", focus: "50% 22%" },
  "vibe-coding": { src: "/cardImages/bane.jpg", focus: "48% 30%" },
  "ad-poster-making": { src: "/cardImages/quinn.jpg", focus: "45% 34%" },
  "debate": { src: "/cardImages/twoface.avif", focus: "80% 30%" },
  "ui-ux": { src: "/cardImages/scarecrow.jpg", focus: "50% 42%" },
  "quiz": { src: "/cardImages/constantine-web.jpg", focus: "50% 34%" },
};

export function FestivalInfo() {
  const [selectedEvent, setSelectedEvent] = useState<Envi9Event | null>(null);
  return <footer id="info" className="info">
    <section id="event-files" className="wrap footer-event-files" aria-labelledby="footer-events-title">
      <div className="footer-event-heading">
        <div><p className="kicker"><span className="pink-rule"/> THE EVENT FILES</p><h2 id="footer-events-title">All eight events.</h2></div>
        <p className="footer-event-note"><span className="footer-event-status" aria-hidden="true"/>Registration details will be posted here once confirmed.</p>
      </div>
      <ol className="footer-event-grid">{allEvents.map((event, index) => {
        const suit = categorySuits[event.category];
        const featured = event.id === "hackathon";
        const art = cardArt[event.id];
        const file = String(index + 1).padStart(2, "0");
        return <li key={event.id} className={featured ? "footer-event-featured-item" : undefined}>
          <button className={`footer-event-card${featured ? " footer-event-card-featured" : ""}${art ? " footer-event-card-art" : ""}`} data-category={event.category} type="button" onClick={click => {
            click.currentTarget.focus({ preventScroll: true });
            setSelectedEvent(event);
          }} aria-label={`Open the ${event.title} event file${featured ? " (main event)" : ""}, ${event.category}`}>
            <span className="footer-event-corner" aria-hidden="true"><b>{file}</b>{suit}</span>
            {!featured && <span className="footer-event-corner footer-event-corner-end" aria-hidden="true"><b>{file}</b>{suit}</span>}
            {!featured && art && <span className="footer-event-photo" aria-hidden="true"><img src={art.src} alt="" loading="lazy" decoding="async" style={{ objectPosition: art.focus }}/></span>}
            {!featured && <span className="footer-event-watermark" aria-hidden="true">{suit}</span>}
            <span className="footer-event-content">
              <small>{featured ? `Main event · ${event.category}` : event.category}</small>
              <strong>{event.title}</strong>
              {featured && <span className="footer-event-lead">Format, schedule and registration will be announced.</span>}
              <span className="footer-event-open" aria-hidden="true">Open file</span>
            </span>
            {featured && <span className="footer-event-art"><img src={jokerArtwork} alt="" width="1920" height="1080" loading="lazy"/></span>}
          </button>
        </li>;
      })}</ol>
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
