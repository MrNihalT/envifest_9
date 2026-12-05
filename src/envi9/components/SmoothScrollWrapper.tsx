import { useEffect, type ReactNode } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface SmoothScrollWrapperProps {
  children: ReactNode;
}

/** Mount once around the ENVI 9 page. GSAP owns Lenis's only animation loop. */
function LenisTickerBridge({ children, reducedMotion }: SmoothScrollWrapperProps & { reducedMotion: boolean }) {
  // The instance appears after ReactLenis mounts, so subscribe through its context.
  const lenis = useLenis();
  useEffect(() => {
    if (!lenis) return;

    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const handleAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      const hash = anchor?.getAttribute("href");
      if (!hash || hash === "#" || anchor?.hasAttribute("download") || lenis.isStopped) return;

      let id: string;
      try {
        id = decodeURIComponent(hash.slice(1));
      } catch {
        return;
      }
      const target = document.getElementById(id);
      if (!target) return;

      event.preventDefault();
      if (location.hash !== hash) history.pushState(null, "", hash);
      if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
      target.focus({ preventScroll: true });
      const header = document.querySelector<HTMLElement>(".site-header-inner, .asy-nav");
      const destination = target.parentElement?.classList.contains("pin-spacer") ? target.parentElement : target;
      const directMobileSection = matchMedia("(max-width: 760px)").matches && ["hall", "event-files", "schedule", "location"].includes(id);
      lenis.scrollTo(destination, { immediate: reducedMotion || directMobileSection, offset: -(header?.offsetHeight ?? 0) });
    };

    document.addEventListener("click", handleAnchorClick);
    return () => {
      document.removeEventListener("click", handleAnchorClick);
      gsap.ticker.remove(tick);
      lenis.off("scroll", ScrollTrigger.update);
    };
  }, [lenis, reducedMotion]);

  return <>{children}</>;
}

export function SmoothScrollWrapper({ children }: SmoothScrollWrapperProps) {
  const reducedMotion = useReducedMotion() === true;

  return (
    <ReactLenis
      root
      options={{ autoRaf: false, lerp: reducedMotion ? 1 : 0.08, smoothWheel: !reducedMotion }}
    >
      <LenisTickerBridge reducedMotion={reducedMotion}>{children}</LenisTickerBridge>
    </ReactLenis>
  );
}
