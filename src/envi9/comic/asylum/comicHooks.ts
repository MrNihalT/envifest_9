import { useRef, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import type gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "lenis/react";
import { autoChoreograph } from "./choreography";

export type LenisRef = { current: ReturnType<typeof useLenis> };

/** Keeps the latest Lenis instance in a ref for event handlers and GSAP callbacks. */
export function useLenisRef() {
  const lenis = useLenis();
  const ref = useRef(lenis);
  ref.current = lenis;
  return ref;
}

type Choreographer = (root: HTMLElement, o: { navH: () => number; scrollTo: (y: number) => void }) => gsap.MatchMedia;

/** Runs a /comic choreography for one view and re-measures once fonts and images settle. */
export function useComicMotion(root: RefObject<HTMLElement | null>, lenisRef: LenisRef, run: Choreographer = autoChoreograph) {
  useGSAP(() => {
    if (!root.current) return;
    const navH = () => document.querySelector<HTMLElement>(".asy-nav")?.offsetHeight ?? 0;
    const scrollTo = (y: number) => { if (lenisRef.current) lenisRef.current.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); };
    const mm = run(root.current, { navH, scrollTo });
    const refresh = () => ScrollTrigger.refresh();
    void document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => { window.removeEventListener("load", refresh); mm.revert(); };
  }, { scope: root });
}
