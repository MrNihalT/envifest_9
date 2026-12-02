import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";

interface JokerIntroLoaderProps {
  onReveal: (ready: boolean) => void;
}

/** A short first-load curtain that waits for the hero image and fonts, with a firm time limit. */
export function JokerIntroLoader({ onReveal }: JokerIntroLoaderProps) {
  const reducedMotion = useReducedMotion() === true;
  const [visible, setVisible] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [blocking, setBlocking] = useState(visible);
  const finished = useRef(false);
  const skipped = useRef(false);
  const lenis = useLenis();

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onReveal(true);
    setVisible(false);
  }, [onReveal]);

  useEffect(() => {
    if (finished.current) return;
    if (reducedMotion) {
      finish();
      setBlocking(false);
      return;
    }

    const imageReady = Promise.allSettled(["/asylum-storm-sky.png"].map(src => {
      const image = new Image();
      image.src = src;
      return image.decode();
    }));
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    let minimumTimer: ReturnType<typeof setTimeout> | undefined;
    let limitTimer: ReturnType<typeof setTimeout> | undefined;
    const minimum = new Promise<void>(resolve => { minimumTimer = setTimeout(resolve, 1750); });
    const limit = new Promise<void>(resolve => { limitTimer = setTimeout(resolve, 2300); });
    let cancelled = false;

    Promise.all([minimum, Promise.race([Promise.allSettled([imageReady, fontsReady]), limit])])
      .then(() => { if (!cancelled) finish(); });

    return () => {
      cancelled = true;
      clearTimeout(minimumTimer);
      clearTimeout(limitTimer);
    };
  }, [finish, reducedMotion]);

  useEffect(() => {
    if (!blocking) return;
    const page = document.querySelector<HTMLElement>(".envi9");
    const previousOverflow = document.body.style.overflow;
    const resume = lenis && !lenis.isStopped;
    page?.setAttribute("inert", "");
    page?.setAttribute("aria-busy", "true");
    document.body.style.overflow = "hidden";
    if (resume) lenis.stop();
    return () => {
      page?.removeAttribute("inert");
      page?.removeAttribute("aria-busy");
      document.body.style.overflow = previousOverflow;
      if (resume) lenis.start();
    };
  }, [blocking, lenis]);

  useEffect(() => {
    if (!blocking && skipped.current) document.getElementById("main")?.focus({ preventScroll: true });
  }, [blocking]);

  return <AnimatePresence onExitComplete={() => setBlocking(false)}>
    {visible && <motion.div className="intro-overlay" initial={false} exit={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: .68, ease: [.76, 0, .24, 1] }}>
      <div className="intro-asylum-image" aria-hidden="true" />
      <div className="intro-asylum-gate" aria-hidden="true"><span/><span/></div>
      <div className="intro-topline"><span>ST. JOSEPH’S COLLEGE (AUTONOMOUS)</span><span>DEPARTMENT OF COMPUTER SCIENCE</span></div>
      <div className="intro-asylum-copy">
        <div className="intro-case-file"><span>CASE FILE / 009</span><span>ACCESS GRANTED</span></div>
        <p className="intro-case">ENVI 9 <span>·</span> THE WILD CARD EDITION</p>
        <div className="intro-asylum-title">WELCOME<br/>TO <em>ARKHAM.</em></div>
        <div className="intro-asylum-seal" aria-hidden="true"><span>9</span><i/></div>
        <p className="intro-asylum-note">THE JOKER LEFT THE GATE UNLOCKED.</p>
        <span className="intro-asylum-line" aria-hidden="true" />
      </div>
      <div className="intro-bottomline"><span>ARKHAM ASYLUM / DEVAGIRI</span><button type="button" onClick={() => { skipped.current = true; finish(); }}>Skip intro ↗</button></div>
    </motion.div>}
  </AnimatePresence>;
}
