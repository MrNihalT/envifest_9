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

    const image = new Image();
    image.src = "/joker-cinema.jpg";
    const imageReady = image.decode().catch(() => undefined);
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    let minimumTimer: ReturnType<typeof setTimeout> | undefined;
    let limitTimer: ReturnType<typeof setTimeout> | undefined;
    const minimum = new Promise<void>(resolve => { minimumTimer = setTimeout(resolve, 2300); });
    const limit = new Promise<void>(resolve => { limitTimer = setTimeout(resolve, 2850); });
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
        <motion.div className="intro-grin" aria-hidden="true" initial={{ opacity: 0, scale: .7, rotate: -9 }}
          animate={{ opacity: 1, scale: 1, rotate: -4 }} transition={{ duration: .9, ease: [.16, 1, .3, 1] }}>
          <svg viewBox="0 0 600 340" fill="none">
            <motion.g initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2, duration: .5 }}>
              <path d="M100 80 Q155 48 218 105 L172 128 Z M382 105 Q445 48 500 80 L428 128 Z" fill="#fffaff" />
              <path d="M149 132 L167 183 L187 135 M413 135 L433 183 L451 132" fill="#e100a4" />
            </motion.g>
            <motion.g initial={{ clipPath: 'inset(0 100% 0 0)' }} animate={{ clipPath: 'inset(0 0% 0 0)' }} transition={{ delay: .45, duration: .85, ease: 'easeInOut' }}>
              <path d="M68 165 Q300 332 532 165 Q479 306 300 310 Q121 306 68 165Z" fill="#e100a4" />
              <path d="M95 190 Q300 315 505 190 Q443 280 300 286 Q157 280 95 190Z" fill="#fffaff" />
              <path d="M148 218 L163 250 M202 243 L211 269 M264 256 L266 283 M332 256 L330 283 M397 243 L389 269 M452 218 L437 250" stroke="#25001d" strokeWidth="7" />
            </motion.g>
          </svg>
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
