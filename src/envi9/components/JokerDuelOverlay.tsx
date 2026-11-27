import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

/** A small, pointer-transparent Joker duel that remains in the viewport while the page scrolls. */
export function JokerDuelOverlay() {
  const scene = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const fighter = scene.current!.querySelector<HTMLElement>(".corner-fighter");
      const travel = () => Math.max(80, window.innerWidth - 2 * (fighter?.offsetWidth ?? 80) - 30);
      const approach = () => Math.max(0, (window.innerWidth - 2 * (fighter?.offsetWidth ?? 80) - 94) / 2);
      const dashDuration = () => Math.min(1.25, Math.max(.58, window.innerWidth / 1050));
      const lift = () => Math.min(window.innerWidth < 640 ? 200 : 280, window.innerHeight * .32);
      const sweep = () => Math.min(window.innerWidth < 640 ? 40 : 130, window.innerWidth * .1);

      const leftBob = gsap.to(".corner-left .corner-bob", { y: -6, duration: 1.25, ease: "sine.inOut", repeat: -1, yoyo: true });
      gsap.to(".corner-right .corner-bob", { y: -7, duration: 1.45, ease: "sine.inOut", repeat: -1, yoyo: true, delay: .45 });

      gsap.timeline({ repeat: -1, repeatDelay: 1.3, repeatRefresh: true, delay: .8 })
        .to(".corner-left", { x: approach, rotate: 5, duration: dashDuration, ease: "power2.inOut" })
        .to(".corner-right", { x: () => -approach(), rotate: -5, duration: dashDuration, ease: "power2.inOut" }, "<")
        .fromTo(".center-clash-burst", { opacity: 0, scale: .35, rotate: -18 }, { opacity: 1, scale: 1.2, rotate: 12, duration: .13 })
        .to(".center-clash-burst", { opacity: 0, scale: 1.65, duration: .22 })
        .to(".corner-left", { y: () => -lift(), rotate: -8, duration: .62, ease: "power2.out" })
        .to(".corner-right", { y: () => -lift(), rotate: 8, duration: .62, ease: "power2.out" }, "<")
        .to(".corner-left", { x: () => approach() + sweep(), y: () => -lift() - 10, rotate: 3, duration: .52, ease: "sine.inOut" })
        .to(".corner-right", { x: () => -approach() + sweep(), y: () => -lift() - 10, rotate: 3, duration: .52, ease: "sine.inOut" }, "<")
        .to(".corner-left", { x: () => approach() - sweep(), y: () => -lift() + 8, rotate: -4, duration: .62, ease: "sine.inOut" })
        .to(".corner-right", { x: () => -approach() - sweep(), y: () => -lift() + 8, rotate: -4, duration: .62, ease: "sine.inOut" }, "<")
        .to(".corner-left", { x: 0, y: 0, rotate: 0, duration: dashDuration, ease: "back.out(1.3)" })
        .to(".corner-right", { x: 0, y: 0, rotate: 0, duration: dashDuration, ease: "back.out(1.3)" }, "<")
        .to(".corner-left .corner-recoil", { x: -5, rotate: -8, duration: .12 })
        .set(".corner-shot-left", { x: 0, opacity: 1, scaleX: .45 }, "<")
        .to(".corner-shot-left", { x: travel, scaleX: 1, duration: .58, ease: "power2.in" }, "<")
        .fromTo(".corner-impact-right", { opacity: 0, scale: .4 }, { opacity: 1, scale: 1.2, duration: .1 }, "<.48")
        .to(".corner-shot-left", { opacity: 0, duration: .08 })
        .to(".corner-impact-right", { opacity: 0, scale: 1.8, duration: .22 })
        .set(".corner-shot-left", { x: 0, scaleX: .45, opacity: 0 })
        .to(".corner-left .corner-recoil", { x: 0, rotate: 0, duration: .22 }, "<")
        .to(".corner-right .corner-recoil", { x: 5, rotate: 8, duration: .12 }, "+=.45")
        .set(".corner-shot-right", { x: 0, opacity: 1, scaleX: .45 }, "<")
        .to(".corner-shot-right", { x: () => -travel(), scaleX: 1, duration: .58, ease: "power2.in" }, "<")
        .fromTo(".corner-impact-left", { opacity: 0, scale: .4 }, { opacity: 1, scale: 1.2, duration: .1 }, "<.48")
        .to(".corner-left .corner-recoil", { y: () => window.innerWidth < 640 ? -12 : 18, rotate: 82, scale: .8, opacity: .72, duration: .28, ease: "power2.in" }, "<")
        .to(".corner-shot-right", { opacity: 0, duration: .08 }, "<")
        .to(".corner-impact-left", { opacity: 0, scale: 1.8, duration: .22 })
        .set(".corner-shot-right", { x: 0, scaleX: .45, opacity: 0 })
        .to(".corner-right .corner-recoil", { x: 0, rotate: 0, duration: .22 }, "<")
        .call(() => leftBob.pause())
        .fromTo(".corner-ko", { opacity: 0, scale: .5, rotate: -12 }, { opacity: 1, scale: 1, rotate: 7, duration: .18 }, "<")
        .to(".corner-ko", { opacity: 1, duration: 2.1 })
        .to(".corner-ko", { opacity: 0, scale: 1.3, duration: .18 })
        .to(".corner-left .corner-recoil", { y: 0, rotate: 0, scale: 1, opacity: 1, duration: .55, ease: "back.out(2.3)" })
        .fromTo(".corner-revive", { opacity: 0, y: 9, scale: .7 }, { opacity: 1, y: 0, scale: 1, duration: .22 }, "<.22")
        .to(".corner-revive", { opacity: 0, y: -9, duration: .4 })
        .call(() => leftBob.resume());
    });
    return () => media.revert();
  }, { scope: scene });

  return <div className="joker-duel-overlay" ref={scene} aria-hidden="true">
    <div className="corner-actor corner-left"><div className="corner-bob"><div className="corner-recoil"><img className="corner-fighter" src="/Lego1.webp" width="602" height="758" alt="" /></div></div></div>
    <span className="center-clash"><span className="center-clash-burst">HA!</span></span>
    <span className="corner-shot corner-shot-left" />
    <span className="corner-impact corner-impact-left">HA!</span>
    <span className="corner-ko">K.O.</span>
    <span className="corner-revive">BACK!</span>
    <span className="corner-shot corner-shot-right" />
    <span className="corner-impact corner-impact-right">HA!</span>
    <div className="corner-actor corner-right"><div className="corner-bob"><div className="corner-recoil"><img className="corner-fighter" src="/Lego1.webp" width="602" height="758" alt="" /></div></div></div>
  </div>;
}
