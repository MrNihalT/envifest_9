import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Menu, X } from "lucide-react";

const links = [
  ["top", "Home"], ["theme", "The theme"], ["events", "Events"],
  ["schedule", "Schedule"], ["info", "Fest info"],
];

export function Wordmark() {
  return <span className="wordmark" aria-label="Envi 9"><i aria-hidden="true">♦</i> ENVI<span>9</span></span>;
}

export function Navigation() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("top");
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(progress.current, {scaleX:0}, {scaleX:1,ease:"none",scrollTrigger:{trigger:document.documentElement,start:"top top",end:"bottom bottom",scrub:true}});
    });
    return () => media.revert();
  }, {scope:nav});
  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id === "top" ? "hero" : id));
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(entry.target.id === "hero" ? "top" : entry.target.id);
      }
    }, { rootMargin: "-12% 0px -65% 0px" });
    sections.forEach(section => section && observer.observe(section));
    const wide = matchMedia("(min-width: 761px)");
    const close = () => setOpen(false);
    wide.addEventListener("change", close);
    return () => { observer.disconnect(); wide.removeEventListener("change", close); };
  }, []);
  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); toggle.current?.focus(); }
    };
    const outside = (event: PointerEvent) => {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    return () => { document.removeEventListener("keydown", escape); document.removeEventListener("pointerdown", outside); };
  }, [open]);
  const link = ([id, label]: string[]) => (
    <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}
      onClick={() => setOpen(false)}>{label}</a>
  );
  return <header className="masthead" ref={nav} onBlur={e => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  }}>
    <div className="wrap mast-inner">
      <a href="#top" className="brand" aria-label="Envi 9 home"><Wordmark /></a>
      <nav className="desktop-nav" aria-label="Festival navigation">{links.slice(0,4).map(link)}</nav>
      <a className="info-link" href="#info" aria-current={active === "info" ? "location" : undefined}>Fest info <span aria-hidden="true">♦</span></a>
      <button type="button" className="menu-button" aria-controls="mobile-nav" aria-expanded={open} ref={toggle}
        onClick={() => setOpen(!open)}>{open ? <X size={20}/> : <Menu size={20}/>} {open ? "Close" : "Menu"}</button>
    </div>
    <AnimatePresence>{open && <motion.nav id="mobile-nav" aria-label="Mobile festival navigation" className="mobile-nav"
      initial={{opacity:0,y:reduce ? 0 : -8}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:reduce ? 0 : .16}}>
      {links.map(link)}
    </motion.nav>}</AnimatePresence>
    <span className="scroll-progress" ref={progress} aria-hidden="true"/>
  </header>;
}
