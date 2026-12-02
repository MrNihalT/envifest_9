import { MapPin } from "lucide-react";
import { BrandMark } from "../components/BrandMark";

export function FestivalInfo() {
  return <footer id="info" className="info">
    <div className="wrap footer-callout">THE GATES<br/><em>ARE OPEN.</em><span>THE NEXT MOVE IS YOURS.</span></div>
    <div className="wrap info-grid">
      <div><p className="kicker"><span className="pink-rule"/> THE REAL-WORLD LOCATION</p>
        <h2 className="section-title">Find us in <em>Devagiri.</em></h2></div>
      <address><strong>Department of Computer Science</strong><br/>St. Joseph’s College (Autonomous)<br/>Devagiri, Calicut, Kerala<br/>
        <a className="map-link" href="https://www.google.com/maps/search/?api=1&query=St.+Joseph%27s+College+Devagiri+Calicut"><MapPin size={15}/>Find the college on Maps</a></address>
    </div>
    <div className="wrap footer-base"><a href="#top" aria-label="Envi 9 home"><BrandMark/></a><a href="#top">Back to top</a></div>
  </footer>;
}
