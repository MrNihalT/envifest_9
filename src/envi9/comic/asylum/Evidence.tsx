import { useState, type CSSProperties } from "react";
import { Lightbox, type LightboxItem } from "./Lightbox";
import { Backdrop, Caption, ComicPage, Panel, Sfx } from "./Panels";
import { evidenceBanner, evidenceCctv, evidenceNewspaper, evidencePins, evidenceSkyline } from "./art";

const pinColors = ["#e3102b", "#1ddd33", "#be80ff", "#f6e94a"];
const tilts = [-4, 3, -2, 5, -3, 2, -5, 4];

/** Page 4: the detective's evidence wall, built from the images in public/envi9/arkhamPin. */
export function PageEvidence() {
  const [open, setOpen] = useState<number | null>(null);
  const items: LightboxItem[] = evidencePins.map(pin => ({ src: pin.src, alt: pin.alt, caption: pin.note, year: `Exhibit ${pin.code}`, category: "Evidence wall" }));

  return <ComicPage id="asy-evidence" number={4} title="The evidence wall" labelledBy="asy-evidence-title" next="Further down the corridor, the cells are waiting…" tabIndex={-1}>
    <Panel span={{ c: 5, r: 2, cs: 1, rs: 1, tc: 12, mc: 6, mr: 3 }} shape="wedge-b" tone="red" num="D" tilt={-.8} className="cb-ev-title">
      <h2 id="asy-evidence-title" className="cb-panel-title cb-panel-title-xl">The evidence wall</h2>
      <p className="cb-narration cb-narration-light">Every face on this wall walked out of the asylum at least once. The red string says they are all connected.</p>
    </Panel>

    <Panel span={{ c: 7, r: 2, cs: 6, rs: 1, tc: 12, mc: 6, mr: 2 }} shape="jag-l" tone="ink" bleed num="E" tilt={.6} className="cb-ev-banner"
      overlay={<Caption tone="green" className="cb-ev-banner-cap">Recovered panel · origin unknown</Caption>}>
      <Backdrop src={evidenceBanner.src} pos={evidenceBanner.pos} />
    </Panel>

    <Panel span={{ c: 5, r: 3, tc: 7, mc: 6, mr: 3 }} shape="kite" tone="paper" num="F" tilt={-1.2} className="cb-ev-paper"
      overlay={<span className="cb-tape cb-ev-tape" aria-hidden="true" />}>
      <img className="cb-ev-newspaper" src={evidenceNewspaper.src} alt={evidenceNewspaper.alt} loading="lazy" decoding="async" />
    </Panel>

    <Panel span={{ c: 3, r: 3, tc: 5, mc: 6, mr: 3 }} shape="rect" tone="ink" bleed num="G" tilt={1} className="cb-ev-cctv"
      overlay={<Caption tone="red" className="cb-ev-rec">● REC · Cam 04</Caption>}>
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet={evidenceCctv.still} />
        <img className="cb-bg" src={evidenceCctv.src} alt={evidenceCctv.alt} loading="lazy" decoding="async" />
      </picture>
      <span className="cb-ev-scan" aria-hidden="true" />
      <span className="cb-ev-stamp" aria-hidden="true">00:00:09</span>
    </Panel>

    <Panel span={{ c: 4, r: 3, tc: 12, mc: 6, mr: 3 }} shape="lean" tone="paper" num="H" tilt={.8} className="cb-ev-notes"
      overlay={<Sfx className="cb-sfx-pop cb-ev-sfx">Hmm…</Sfx>}>
      <p className="cb-ev-notes-head">Detective’s notes</p>
      <ol className="cb-ev-notes-list">
        <li>Everyone on the wall got out.</li>
        <li>Follow the red string.</li>
        <li>Click a photo to examine it.</li>
      </ol>
    </Panel>

    <Panel span={{ c: 12, r: 6, tc: 12, mc: 6, mr: 8 }} shape="rect" tone="ink" num="I" className="cb-board-panel" faceClassName="cb-board">
      <Backdrop src={evidenceSkyline} pos="50% 30%" className="cb-board-sky" />
      <svg className="cb-strings" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <polyline pathLength="1" points="8,10 31,34 56,14 78,40 94,12" />
        <polyline pathLength="1" points="12,62 36,46 60,70 86,52" />
        <polyline pathLength="1" points="20,90 46,78 70,94 90,76" />
        <polyline pathLength="1" points="31,34 36,46 46,78" />
        <polyline pathLength="1" points="78,40 86,52 90,76" />
      </svg>
      <ul className="cb-pins">
        {evidencePins.map((pin, i) => <li key={pin.src} className="cb-pin" style={{ "--pin-tilt": `${tilts[i % tilts.length]}deg`, "--pin": pinColors[i % pinColors.length] } as CSSProperties}>
          <button type="button" className="cb-pin-btn" onClick={() => setOpen(i)}>
            <img src={pin.src} alt="" loading="lazy" decoding="async" style={{ aspectRatio: pin.ratio }} />
            <span className="cb-pin-note"><b>#{pin.code}</b> {pin.note}</span>
            <span className="asy-sr">Examine exhibit {pin.code}: {pin.alt}</span>
          </button>
        </li>)}
      </ul>
    </Panel>
    <Lightbox items={items} index={open} onChange={setOpen} onClose={() => setOpen(null)} />
  </ComicPage>;
}
