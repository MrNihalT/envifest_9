import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";

interface JokerIntroLoaderProps {
  onReveal: (ready: boolean) => void;
}

/** A short first-load curtain that lets the 3D scene and type load behind the logo. */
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

    const imageReady = Promise.allSettled(["/logo/Logo-fast.webp"].map(src => {
      const image = new Image();
      image.src = src;
      return image.decode();
    }));
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    let sceneReadyListener: (() => void) | undefined;
    const sceneReady = new Promise<void>(resolve => {
      if (document.documentElement.dataset.envi9SceneReady === "true") resolve();
      else {
        sceneReadyListener = () => resolve();
        window.addEventListener("envi9-scene-ready", sceneReadyListener, { once: true });
      }
    });
    let minimumTimer: ReturnType<typeof setTimeout> | undefined;
    let limitTimer: ReturnType<typeof setTimeout> | undefined;
    const minimum = new Promise<void>(resolve => { minimumTimer = setTimeout(resolve, 2500); });
    const limit = new Promise<void>(resolve => { limitTimer = setTimeout(resolve, 3600); });
    let cancelled = false;

    Promise.all([minimum, Promise.race([Promise.allSettled([imageReady, fontsReady, sceneReady]), limit])])
      .then(() => { if (!cancelled) finish(); });

    return () => {
      cancelled = true;
      clearTimeout(minimumTimer);
      clearTimeout(limitTimer);
      if (sceneReadyListener) window.removeEventListener("envi9-scene-ready", sceneReadyListener);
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
      transition={{ duration: .42, ease: [.76, 0, .24, 1] }}>
      <button className="intro-logo-skip" type="button" aria-label="Skip intro" onClick={() => { skipped.current = true; finish(); }}>
        <img className="intro-envi-logo" src="/logo/Logo-fast.webp" alt="ENVI 9" width="900" height="900" />
      </button>
    </motion.div>}
  </AnimatePresence>;
}
