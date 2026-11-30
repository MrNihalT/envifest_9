import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const characters = [
  { name:"The Joker", rank:"J", suit:"♠", image:"/joker-cinema.jpg", label:"THE ART OF DISRUPTION", text:"A wild idea can change the game. Bring your sharpest thinking, break the expected pattern, and turn a little chaos into something brilliant." },
  { name:"Harley Quinn", rank:"Q", suit:"♦", image:"/harley-cinema.jpg", label:"CREATIVITY WITHOUT A SCRIPT", text:"Bold moves. Unapologetic ideas. A spark of mischief. Give your imagination the stage and make something nobody saw coming." },
];

export function ThemeShowcase() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(min-width: 900px) and (min-height: 850px) and (prefers-reduced-motion: no-preference)", () => {
      const distance = () => Math.max(0, track.current!.scrollWidth - viewport.current!.clientWidth);
      gsap.to(track.current, {x:() => -distance(), ease:"none", scrollTrigger:{
        trigger:section.current, start:"top top", end:() => "+=" + distance(),
        pin:true, scrub:1, invalidateOnRefresh:true
      }});
    });
    document.fonts.ready.then(() => { if (section.current) ScrollTrigger.refresh(); });
    return () => media.revert();
  }, {scope:section});
  return <section className="theme-section" id="theme" ref={section} aria-labelledby="theme-title">
    <div className="wrap">
      <p className="kicker"><span className="pink-rule"/> THE THEME</p>
      <h2 className="section-title" id="theme-title">Two minds.<br/><em>One beautiful chaos.</em></h2>
      <div className="chapter-window" ref={viewport}><div className="chapter-track" ref={track}>
        {characters.map(({name,rank,suit,text,image,label}) => <article className="chapter" key={rank}>
          <div className="chapter-art" aria-hidden="true"><img src={image} width={rank === "J" ? 3840 : 600} height={rank === "J" ? 2400 : 1200} loading="lazy" alt=""/><span className="chapter-suit">{suit}</span></div>
          <div className="chapter-text"><p className="chapter-label">{label}</p><h3>{name}</h3><p>{text}</p></div>
        </article>)}
      </div></div>
    </div>
  </section>;
}
