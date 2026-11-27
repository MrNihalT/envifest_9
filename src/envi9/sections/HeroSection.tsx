import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CalendarDays, Layers3, MapPin } from "lucide-react";
import { ParallaxLayer } from "../components/ParallaxLayer";


export function HeroSection() {
  const stage = useRef<HTMLElement>(null);
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({defaults:{ease:"power3.out"}})
        .from("[data-enter]", {y:22,opacity:0,duration:.58,stagger:.065})
        .from(".deck-print", {clipPath:"inset(0 0 100% 0)",duration:.55}, .1)
        .from(".duel-strip", {y:26,opacity:0,duration:.5}, .55);
      gsap.timeline({repeat:-1,repeatDelay:1,delay:1.4})
        .to(".duel-left", {x:31,rotate:8,duration:.33,ease:"power2.in"})
        .to(".duel-right", {x:-31,rotate:-8,duration:.33,ease:"power2.in"}, "<")
        .fromTo(".duel-clash", {opacity:0,scale:.3,rotate:-45,xPercent:-50}, {opacity:1,scale:1.25,rotate:35,xPercent:-50,duration:.16}, "<.2")
        .to(".duel-clash", {opacity:0,scale:1.8,duration:.24})
        .to(".duel-left", {x:0,rotate:-6,duration:.48,ease:"back.out(2)"}, "<")
        .to(".duel-right", {x:0,rotate:6,duration:.48,ease:"back.out(2)"}, "<")
        .to([".duel-left",".duel-right"], {rotate:0,duration:.25});
    });
    return () => media.revert();
  }, {scope:stage});
  return <section id="hero" className="hero" aria-labelledby="festival-title" ref={stage}>
    <ParallaxLayer className="hero-atmosphere" speed={.14}><div className="halftone"/></ParallaxLayer>
    <div className="wrap hero-layout">
      <ParallaxLayer className="hero-copy" speed={-.08}>
        <p className="kicker" data-enter><span className="pink-rule"/> DEVAGIRI’S ANNUAL TECHFEST</p>
        <h1 id="festival-title" aria-label="ENVI Nine"><span data-enter>ENVI</span><em data-enter>NINE<span className="title-period">.</span></em></h1>
        <p className="hero-tag" data-enter>The wild card edition.</p>
        <p className="hero-desc" data-enter>Joker meets Harley Quinn at the techfest from the Department of Computer Science, St. Joseph’s College, Devagiri.</p>
        <div className="actions" data-enter><a className="button primary" href="#events"><Layers3 size={17}/>Explore events</a>
          <a className="button ghost" href="#schedule"><CalendarDays size={17}/>View schedule</a></div>
      </ParallaxLayer>
      <ParallaxLayer className="deck-stage" speed={-.22}>
        <figure className="deck-print" aria-label="Joker and Harley Quinn inside the festival emblem on a printed playing card">
          <div className="deck-back" aria-hidden="true"><div className="diamond-back"/></div>
          <div className="deck-face" aria-hidden="true">
            <div className="card-frame"/>
            <span className="card-index">9<small>♦</small></span>
            <div className="card-cartouche">ENVIFEST</div>
            <div className="card-image"><img src="/logoMain.jpeg" width="1600" height="1600" fetchPriority="high" alt=""/></div>
            <div className="card-legend"><i>♦</i><strong>THE WILD CARD</strong><i>♦</i></div>
            <div className="card-suits">♠ ♥ ♣ ♦</div>
            <span className="card-index inverse">9<small>♦</small></span>
          </div>
        </figure>
      </ParallaxLayer>
    </div>
    <div className="wrap duel-strip">
      <p className="duel-caption">THE JOKER'S GAME <span aria-hidden="true">♦</span></p>
      <div className="duel-stage" role="img" aria-label="Two small Lego Joker figures lunge toward each other in a comic-style face-off">
        <div className="duel-fighter duel-left"><img src="/Lego1.webp" width="602" height="758" alt="" fetchPriority="high"/></div>
        <span className="duel-clash" aria-hidden="true">✹</span>
        <div className="duel-fighter duel-right"><img src="/Lego1.webp" width="602" height="758" alt="" fetchPriority="high"/></div>
      </div>
      <p className="duel-laugh" aria-hidden="true">HA! HA! HA!</p>
    </div>
    <div className="wrap hero-foot"><span><MapPin size={15}/> Devagiri, Calicut</span><span className="suit-run" aria-hidden="true">♠ <i>♥</i> ♣ <i>♦</i></span><a href="#theme">Explore the theme <b aria-hidden="true">↓</b></a></div>
  </section>;
}
