import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const characters = [
  { name:"The Joker", rank:"J", suit:"♠", text:"Every deck has a wild card. The Joker is ours. His grin cuts through the festival emblem, inviting you to look twice at what seems obvious." },
  { name:"Harley Quinn", rank:"Q", suit:"♦", text:"Harley brings the diamonds. Her harlequin pattern breaks the symmetry of the deck, giving the ninth edition its sharp angles and flash of pink." },
];

export function ThemeShowcase() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(min-width: 900px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)", () => {
      const distance = () => Math.max(0, track.current!.scrollWidth - viewport.current!.clientWidth);
      gsap.to(track.current, {x:() => -distance(), ease:"none", scrollTrigger:{
        trigger:section.current, start:"top 75px", end:() => "+=" + distance(),
        pin:true, scrub:1, invalidateOnRefresh:true
      }});
    });
    document.fonts.ready.then(() => { if (section.current) ScrollTrigger.refresh(); });
    return () => media.revert();
  }, {scope:section});
  return <section className="theme-section" id="theme" ref={section} aria-labelledby="theme-title">
    <div className="wrap">
      <p className="kicker"><span className="pink-rule"/> THE THEME</p>
      <h2 className="section-title" id="theme-title">Behind the <em>cards.</em></h2>
      <div className="chapter-window" ref={viewport}><div className="chapter-track" ref={track}>
        {characters.map(({name,rank,suit,text}) => <article className="chapter" key={rank}>
          <div className="chapter-art" aria-hidden="true"><small>{rank}</small><span>{suit}</span><small>{rank}</small></div>
          <div className="chapter-text"><h3>{name}</h3><p>{text}</p></div>
        </article>)}
      </div></div>
    </div>
  </section>;
}
