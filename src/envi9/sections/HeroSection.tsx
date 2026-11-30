import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { motion, useReducedMotion } from "motion/react";
import { CalendarDays, Layers3, MapPin } from "lucide-react";
import { ParallaxLayer } from "../components/ParallaxLayer";


export function HeroSection({ reveal = true, onPlay }: { reveal?: boolean; onPlay: () => void }) {
  const stage = useRef<HTMLElement>(null);
  const [flipped, setFlipped] = useState(false);
  const reducedMotion = useReducedMotion();
  useGSAP(() => {
    if (!reveal) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({defaults:{ease:"power3.out"}})
        .from("[data-enter]", {y:22,opacity:0,duration:.58,stagger:.065})
        .from(".deck-print", {clipPath:"inset(0 0 100% 0)",duration:.55}, .1);
    });
    return () => media.revert();
  }, {scope:stage, dependencies:[reveal], revertOnUpdate:true});
  return <section id="hero" className="hero" aria-labelledby="festival-title" ref={stage}>
    <ParallaxLayer className="hero-atmosphere" speed={.14}><img className="hero-cinema" src="/joker-cinema.jpg" width="3840" height="2400" alt=""/><div className="halftone"/></ParallaxLayer>
    <div className="wrap hero-layout">
      <ParallaxLayer className="hero-copy" speed={-.08}>
        <p className="kicker" data-enter><span className="pink-rule"/> ST. JOSEPH’S COLLEGE · DEVAGIRI</p>
        <h1 id="festival-title" aria-label="ENVI Nine"><span data-enter>ENVI</span><em data-enter>NINE<span className="title-period">.</span></em></h1>
        <p className="hero-tag" data-enter>A little chaos. A lot of genius.</p>
        <p className="hero-desc" data-enter>The wild card edition of Devagiri’s MCA techfest. Build the unexpected. Challenge the obvious. Make your move.</p>
        <div className="actions" data-enter><a className="button primary" href="#events"><Layers3 size={17}/>Explore events</a>
          <a className="button ghost" href="#schedule"><CalendarDays size={17}/>View schedule</a></div>
      </ParallaxLayer>
      <ParallaxLayer className="deck-stage" speed={-.22}>
        <div className="deck-print"><span className="deck-note" aria-hidden="true">PICK A SIDE.</span>
          <div className="deck-back" aria-hidden="true"><div className="diamond-back"/></div>
          <motion.button type="button" className="hero-flip" aria-label="Flip the Joker and Harley card" aria-pressed={flipped}
            onClick={() => setFlipped(value => !value)} animate={{ rotateY: flipped ? 180 : 0 }}
            transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 110, damping: 19 }}>
          <span className="deck-face hero-card-front" aria-hidden="true">
            <span className="card-frame"/>
            <span className="card-index">9<small>♦</small></span>
            <span className="card-cartouche">ENVIFEST</span>
            <span className="card-image"><img src="/joker-dc.jpg" width="384" height="582" alt=""/></span>
            <span className="card-legend"><i>♦</i><strong>THE JOKER</strong><i>♦</i></span>
            <span className="card-suits">♠ ♥ ♣ ♦</span>
            <span className="card-index inverse">9<small>♦</small></span>
          </span>
          <span className="deck-face hero-card-reverse" aria-hidden="true">
            <span className="card-frame"/><span className="card-index">J<small>♠</small></span>
            <span className="card-cartouche">HARLEY QUINN</span>
            <span className="card-image"><img src="/harley-dc.jpg" width="384" height="582" alt="" /></span>
            <span className="card-legend"><strong>WILD AT HEART.</strong></span>
            <span className="card-suits">YOUR MOVE.</span>
            <span className="card-index inverse">J<small>♠</small></span>
          </span>
          </motion.button>
          <span className="hero-flip-hint">{flipped ? "HARLEY IS IN PLAY" : "EVERY CARD HAS A SECOND SIDE"}<b> TAP TO FLIP ↻</b></span>
        </div>
      </ParallaxLayer>
    </div>
    <div className="hero-edition" aria-hidden="true">ENTER THE UNEXPECTED</div>
    <div className="wrap hero-foot"><span><MapPin size={15}/> Devagiri, Calicut</span><span className="suit-run" aria-hidden="true">♠ <i>♥</i> ♣ <i>♦</i></span><button type="button" onClick={onPlay}>Enter Vibe Center <b aria-hidden="true">✦</b></button></div>
  </section>;
}
