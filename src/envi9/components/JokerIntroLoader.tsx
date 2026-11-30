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
  const [flipped, setFlipped] = useState(false);
  const [readyToFinish, setReadyToFinish] = useState(false);
  const finished = useRef(false);
  const skipped = useRef(false);
  const holdUntil = useRef(0);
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
    image.src = "/logoMain.jpeg";
    const imageReady = image.decode().catch(() => undefined);
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    let minimumTimer: ReturnType<typeof setTimeout> | undefined;
    let limitTimer: ReturnType<typeof setTimeout> | undefined;
    const minimum = new Promise<void>(resolve => { minimumTimer = setTimeout(resolve, 1950); });
    const limit = new Promise<void>(resolve => { limitTimer = setTimeout(resolve, 2850); });
    let cancelled = false;

    Promise.all([minimum, Promise.race([Promise.allSettled([imageReady, fontsReady]), limit])])
      .then(() => { if (!cancelled) setReadyToFinish(true); });

    return () => {
      cancelled = true;
      clearTimeout(minimumTimer);
      clearTimeout(limitTimer);
    };
  }, [finish, reducedMotion]);

  useEffect(() => {
    if (!readyToFinish || finished.current) return;
    const timer = setTimeout(finish, Math.max(0, holdUntil.current - Date.now()));
    return () => clearTimeout(timer);
  }, [readyToFinish, flipped, finish]);

  const flipCard = () => {
    holdUntil.current = Date.now() + 1450;
    setFlipped(value => !value);
  };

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
        <motion.div className="intro-art" initial={{ opacity: 0, y: 30, rotate: -8, scale: .88 }}
          animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }} transition={{ duration: .68, ease: [.2, .75, .2, 1] }}>
          <span className="intro-card-back" aria-hidden="true" />
          <motion.button type="button" className="intro-card-toggle" onClick={flipCard}
            aria-label={flipped ? "Show ENVI emblem" : "Reveal the Joker card"} aria-pressed={flipped}
            animate={{ rotateY: flipped ? 180 : 0, rotateZ: 8 }}
            transition={{ type: "spring", stiffness: 190, damping: 23 }}>
            <span className="intro-card-face intro-card-front"><span className="intro-card-corner">9 <i>♦</i></span><img src="/logoMain.jpeg" width="1600" height="1600" alt="" /><span className="intro-card-corner inverse">9 <i>♦</i></span></span>
            <span className="intro-card-face intro-card-reverse"><span className="intro-joker-ha">HA!</span><img src="/Lego1.webp" width="560" height="560" alt="" /><span className="intro-joker-caption">THE WILD CARD</span></span>
          </motion.button>
        </motion.div>
        <p className="intro-card-hint">{flipped ? "THE JOKER IS IN PLAY · TAP AGAIN" : "TAP THE CARD TO REVEAL THE JOKER"}</p>
        <motion.p className="intro-kicker" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .22, duration: .45 }}>MCA TECHFEST · DEVAGIRI</motion.p>
        <motion.p className="intro-title" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .32, duration: .55 }}>
          ENVI <em>NINE.</em>
        </motion.p>
        <p className="intro-status" role="status" aria-live="polite">PREPARING THE WILD CARD</p>
        <span className="intro-track" aria-hidden="true"><span /></span>
      </div>
      <div className="intro-bottomline"><span>♠ <i>♥</i> ♣ <i>♦</i></span><button type="button" onClick={() => { skipped.current = true; finish(); }}>Skip intro <span aria-hidden="true">↗</span></button></div>
    </motion.div>}
  </AnimatePresence>;
}
