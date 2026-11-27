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
        .from(".lego-character", {y:72,opacity:0,rotate:16,scale:.78,duration:.75}, .38);
      gsap.to(".lego-character", {x:34,y:-14,rotate:-6,duration:2.5,ease:"sine.inOut",repeat:-1,yoyo:true,delay:1.1});
      gsap.to(".lego-shadow", {scaleX:.74,opacity:.38,duration:2.5,ease:"sine.inOut",repeat:-1,yoyo:true,delay:1.1});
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
        <div className="lego-hero" role="img" aria-label="Lego Joker character moving beside the ENVI Nine playing card">
          <span className="lego-shadow" aria-hidden="true"/>
          <img className="lego-character" src="/Lego1.webp" width="602" height="758" alt="" fetchPriority="high"/>
          <span className="lego-spark lego-spark-one" aria-hidden="true">✦</span>
          <span className="lego-spark lego-spark-two" aria-hidden="true">✦</span>
        </div>
      </ParallaxLayer>
    </div>
    <div className="wrap hero-foot"><span><MapPin size={15}/> Devagiri, Calicut</span><span className="suit-run" aria-hidden="true">♠ <i>♥</i> ♣ <i>♦</i></span><a href="#theme">Explore the theme <b aria-hidden="true">↓</b></a></div>
  </section>;
}
