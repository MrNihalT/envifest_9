import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { motion, useReducedMotion } from "motion/react";
import { Volume2, VolumeX, ArrowDown, Sparkles } from "lucide-react";
import { useStorySound } from "../components/StorySound";

gsap.registerPlugin(ScrollTrigger);

const cards = [
  { suit: "♠", title: "BUILD", detail: "A clever idea can change the whole game.", image: "/joker-dc.jpg" },
  { suit: "♥", title: "BATTLE", detail: "Bring your sharpest mind to the table.", image: "/harley-dc.jpg" },
  { suit: "♣", title: "CREATE", detail: "Make a little beautiful madness.", image: "/logoMain.jpeg" },
];

export function StoryExperience() {
  const root = useRef<HTMLElement>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [gun, setGun] = useState(false);
  const [trick, setTrick] = useState(false);
  const [finale, setFinale] = useState(false);
  const reduce = useReducedMotion() === true;
  const sound = useStorySound();

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and (min-width: 800px)", () => {
      const walker = root.current?.querySelector<HTMLElement>(".walk-figure");
      const walkScene = root.current?.querySelector<HTMLElement>(".story-walk");
      if (walker && walkScene) {
        gsap.fromTo(walker, { x: "-32vw" }, { x: "28vw", ease: "none", scrollTrigger: { trigger: walkScene, start: "top bottom", end: "bottom top", scrub: .6 } });
        gsap.to(walker.querySelector("img"), { y: -8, yoyo: true, repeat: -1, duration: .38, ease: "sine.inOut" });
      }
      gsap.utils.toArray<HTMLElement>(".story-chapter").forEach(section => {
        gsap.from(section.querySelectorAll(".story-reveal"), {
          y: 55, opacity: 0, stagger: .12, duration: .8, ease: "power2.out",
          scrollTrigger: { trigger: section, start: "top 72%", once: true },
        });
      });
    });
    return () => media.revert();
  }, { scope: root });

  const magic = () => { setTrick(value => !value); sound.cue("magic"); sound.speak(1); };
  const choose = (index: number) => { setChosen(index); sound.cue("card"); sound.speak(2); };
  const fire = () => { setGun(false); requestAnimationFrame(() => setGun(true)); sound.cue("pop"); sound.speak(3); };
  const flip = () => { setFinale(value => !value); sound.cue("card"); sound.speak(4); };

  return <section className="story" ref={root} aria-label="ENVI Nine interactive Joker story">
    <div className="story-fixed-ui"><span className="story-mark">ENVI<span> / 09</span></span><button type="button" onClick={sound.toggle} aria-pressed={sound.enabled} aria-label={sound.enabled ? "Turn story sound off" : "Turn story sound on"}>{sound.enabled ? <Volume2 size={19}/> : <VolumeX size={19}/>}<span> SOUND {sound.enabled ? "ON" : "OFF"}</span></button></div>
    <section className="story-chapter story-opening" aria-labelledby="story-title">
      <div className="story-skyline" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/></div>
      <div className="story-opening-copy story-reveal"><p className="story-eyebrow">ST. JOSEPH’S COLLEGE · DEVAGIRI · MCA TECHFEST</p><p className="story-prologue">THE WILD CARD EXPERIENCE</p><h1 id="story-title">ENVI <em>NINE</em><span>.</span></h1><p className="story-lead">The city has a new wild card.<br/>This time, it’s <strong>you.</strong></p><a className="story-link" href="#story-walk">ENTER THE STORY <ArrowDown size={17}/></a></div>
      <span className="story-issue" aria-hidden="true">ISSUE 09<br/>THE WILD CARD EDITION</span>
    </section>

    <section id="story-walk" className="story-chapter story-walk" aria-labelledby="walk-title">
      <div className="story-walk-frame" aria-hidden="true"><div className="story-ink-cloud"/><div className="walk-figure"><img src="/joker-transparent.png" alt=""/></div><span className="walk-ground"/></div>
      <div className="story-walk-copy story-reveal"><p className="story-eyebrow">01 / THE ARRIVAL</p><h2 id="walk-title">A grin enters <em>Devagiri.</em></h2><p>Some stories begin with a plan. This one begins with a wild card—and a campus full of minds ready to play it.</p><a href="#story-magic">TURN THE PAGE ↓</a></div>
      <div className="story-walk-inset" aria-hidden="true"><img src="/joker-dc.jpg" alt=""/></div>
      <div className="story-walk-number" aria-hidden="true">01 / 05</div>
    </section>

    <section id="story-magic" className="story-chapter story-magic" aria-labelledby="magic-title">
      <img className="story-magic-joker" src="/joker-transparent.png" alt="" aria-hidden="true" loading="lazy"/>
      <div className="story-caption story-reveal"><span>02 / THE INVITATION</span><h2 id="magic-title">Watch the <em>hand.</em></h2><p>One little trick. A thousand possibilities. The stage is set for two days of inventive chaos.</p></div>
      <button className={`magic-hand ${trick ? "is-open" : ""}`} type="button" onClick={magic} aria-label={trick ? "Close the magic hand" : "Open the magic hand to reveal a card"}><span className="magic-cuff"/><span className="magic-palm" aria-hidden="true"><svg viewBox="0 0 180 180"><defs><pattern id="hand-engraving" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(14)"><path d="M0 0v8M4 0v8" stroke="#181313" strokeWidth=".7"/></pattern></defs><path d="M44 137 33 101 Q28 88 38 83 Q46 78 52 87 L59 101 52 51 Q50 38 60 36 Q71 34 74 48 L80 91 76 31 Q76 17 88 17 Q100 17 101 31 L103 88 106 42 Q107 28 119 29 Q131 30 130 44 L127 94 139 65 Q145 53 156 58 Q167 63 160 75 L138 132 Q128 157 99 164 L74 162 Q55 159 44 137Z"/><path className="hand-hatch" d="M44 137 33 101 Q28 88 38 83 Q46 78 52 87 L59 101 52 51 Q50 38 60 36 Q71 34 74 48 L80 91 76 31 Q76 17 88 17 Q100 17 101 31 L103 88 106 42 Q107 28 119 29 Q131 30 130 44 L127 94 139 65 Q145 53 156 58 Q167 63 160 75 L138 132 Q128 157 99 164 L74 162 Q55 159 44 137Z"/></svg></span><span className="magic-secret" aria-hidden="true">ENVI<br/>9</span><span className="magic-instruction">{trick ? "AGAIN? ↻" : "TAP FOR A TRICK ✦"}</span></button>
      <div className="story-floor" aria-hidden="true"/>
    </section>

    <section className="story-chapter story-cards" aria-labelledby="cards-title">
      <div className="story-caption story-reveal"><span>03 / CHOOSE YOUR CHAOS</span><h2 id="cards-title">Pick a <em>card.</em></h2><p>Three doors. One festival. Which side of the deck are you on?</p></div>
      <div className="story-card-deck" role="group" aria-label="Choose a festival card">{cards.map((card, index) => <button key={card.title} type="button" className={`story-pick-card ${chosen === index ? "selected" : ""}`} onClick={() => choose(index)} aria-pressed={chosen === index} style={{"--card-rotation": `${(index - 1) * 8}deg`} as React.CSSProperties}><span className="pick-corner">ENVI / 09 <span>{card.suit}</span></span><span className="pick-art"><img src={card.image} alt="" loading="lazy"/></span><strong>{card.title}</strong><span className="pick-detail">{chosen === index ? card.detail : "TAP TO REVEAL"}</span></button>)}</div>
      <a className="story-underlink" href="#events">SEE ALL 11 EVENTS ↗</a>
    </section>

    <section className="story-chapter story-pop" aria-labelledby="pop-title">
      <div className="story-caption story-reveal"><span>04 / EXPECT THE UNEXPECTED</span><h2 id="pop-title">Bang? <em>Gotcha.</em></h2><p>Every twist has another side. Go on—pull the trigger.</p></div>
      <button type="button" className={`flag-gun ${gun ? "fired" : ""}`} onClick={fire} aria-label="Pull the toy revolver trigger and reveal a BANG flag"><svg viewBox="0 0 560 300" role="img" aria-label="Comic toy revolver"><path className="gun-outline" d="M78 102h154l36-36h66l-9 36h151v42H325l-28 24-25-9-46 25-26-25-37 9-22 83-61-10 14-105H78z"/><circle cx="261" cy="139" r="47"/><circle cx="261" cy="139" r="22"/><path d="M187 161l47 41 37-19"/><path d="M331 107h139"/></svg><span className="flag-stream" aria-hidden="true"><span>HA!<small>BANG?</small></span></span><span className="gun-prompt">{gun ? "ONE MORE? ↻" : "PULL THE TRIGGER"}</span></button>
      <p className="story-safety">A cartoon gag. The only real danger is missing out.</p>
    </section>

    <section className="story-chapter story-finale" aria-labelledby="finale-title">
      <img className="finale-joker-figure" src="/joker-transparent.png" alt="" aria-hidden="true" loading="lazy"/>
      <div className="story-caption story-reveal"><span>05 / THE LAST REVEAL</span><h2 id="finale-title">The last <em>laugh.</em></h2><p>The Joker holds one final card. Flip it and find out whose move comes next.</p></div>
      <motion.button className="finale-card" type="button" aria-label="Flip the final Joker card" aria-pressed={finale} onClick={flip} animate={{ rotateY: finale ? 180 : 0 }} transition={reduce ? {duration:0} : {type:"spring", stiffness:110, damping:20}}><span className="finale-face"><img src="/joker-dc.jpg" alt=""/><b>THE JOKER</b></span><span className="finale-face finale-back"><strong>YOUR<br/>MOVE.</strong><small>ENVI NINE · DEVAGIRI</small></span></motion.button>
      <div className="finale-actions"><a href="#events">EXPLORE EVENTS ↗</a><a href="#schedule">VIEW SCHEDULE ↗</a></div>
      <Sparkles className="finale-spark" aria-hidden="true"/>
    </section>
  </section>;
}
