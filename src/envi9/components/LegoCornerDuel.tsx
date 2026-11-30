import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

/** A contained duel: characters stay near the corner and double as playground controls. */
export function LegoCornerDuel({ onPlay }: { onPlay: () => void }) {
  const scene = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  useGSAP(() => {
    if (paused) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ repeat: -1, repeatDelay: 2.4 })
        .to(".mini-left-art", { x: 12, rotate: 9, duration: .5 })
        .to(".mini-right-art", { x: -12, rotate: -9, duration: .5 }, "<")
        .to(".mini-left-art", { y: -14, duration: .25, yoyo: true, repeat: 1 })
        .fromTo(".mini-zap", { opacity: 0, scale: .3 }, { opacity: 1, scale: 1, duration: .18 }, "<.2")
        .to(".mini-right-art", { rotate: 65, y: 8, duration: .25 })
        .to(".mini-zap", { opacity: 0, duration: .15 })
        .to(".mini-right-art", { rotate: 0, y: 0, x: 0, duration: .5, ease: "back.out(2)" }, "+=.7")
        .to(".mini-left-art", { x: 0, rotate: 0, duration: .5 }, "<");
    });
    return () => media.revert();
  }, { scope: scene, dependencies: [paused], revertOnUpdate: true });
  return <div className="mini-duel" ref={scene}>
    <div className="mini-stage">
      <button className="mini-left" type="button" onClick={onPlay} aria-label="Play with the left Lego Joker"><img className="mini-left-art" src="/Lego1.webp" width="602" height="758" alt=""/></button>
      <span className="mini-zap" aria-hidden="true">HA!</span>
      <button className="mini-right" type="button" onClick={onPlay} aria-label="Play with the right Lego Joker"><span><img className="mini-right-art" src="/Lego1.webp" width="602" height="758" alt=""/></span></button>
    </div>
    <button className="mini-pause" type="button" onClick={() => setPaused(value => !value)} aria-pressed={paused}>{paused ? "Resume duel" : "Pause duel"}</button>
  </div>;
}
