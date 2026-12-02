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
    const minimum = new Promise<void>(resolve => { minimumTimer = setTimeout(resolve, 1200); });
    const limit = new Promise<void>(resolve => { limitTimer = setTimeout(resolve, 1800); });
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
      <div className="intro-noise" aria-hidden="true" />
      <div className="intro-topline"><span>ST. JOSEPH'S COLLEGE (AUTONOMOUS)</span><span>DEPARTMENT OF COMPUTER SCIENCE</span></div>
      <div className="intro-center">
        <div className="intro-laughter" aria-hidden="true"><span>HA</span><span>HA</span><span>HA</span></div>
        <motion.div className="intro-signal" initial={{ opacity: 0, scale: .72, rotate: -18 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: .9, ease: [.2, 1, .3, 1] }} aria-hidden="true">
          <span className="intro-signal-ring"/><span className="intro-signal-ring"/>
          <svg viewBox="0 0 260 260"><path d="M51 90 98 114 107 84M209 90 162 114 153 84"/><path d="M43 149 Q130 245 217 149 Q130 196 43 149Z"/><path d="M89 168 102 181M130 181v15M171 168l-13 13"/></svg>
          <b>THE WILD CARD</b>
        </motion.div>
        <motion.p className="intro-kicker" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .22, duration: .45 }}>MCA TECHFEST · DEVAGIRI</motion.p>
        <motion.p className="intro-title" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .32, duration: .55 }}>
          ENVI <em>NINE.</em>
        </motion.p>
        <p className="intro-status" role="status" aria-live="polite">LET THE CHAOS BEGIN</p>
        <span className="intro-track" aria-hidden="true"><span /></span>
      </div>
      <div className="intro-bottomline"><span>ENVI / 09</span><button type="button" onClick={() => { skipped.current = true; finish(); }}>Skip intro <span aria-hidden="true">↗</span></button></div>
    </motion.div>}
  </AnimatePresence>;
}
