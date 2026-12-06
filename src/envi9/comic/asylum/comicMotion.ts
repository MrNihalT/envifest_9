import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Comic-book motion vocabulary for /comic. Every helper animates transform, opacity or clip-path only,
 * and must be called inside a gsap.matchMedia/useGSAP context so it is reverted on unmount or breakpoint change.
 */

export type Enter = "left" | "right" | "up" | "down" | "zoom" | "spin" | "drop" | "flip" | "pop" | "wipe-l" | "wipe-r" | "wipe-t" | "iris";
export type Turn = "slide-r" | "slide-l" | "unfold" | "ink";

const isClip = (v: Enter) => v.startsWith("wipe") || v === "iris";

function start(v: Enter, m: number): gsap.TweenVars {
  switch (v) {
    case "left": return { xPercent: -45 * m, rotate: -7 * m, opacity: 0 };
    case "right": return { xPercent: 45 * m, rotate: 7 * m, opacity: 0 };
    case "up": return { yPercent: 40 * m, opacity: 0 };
    case "down": return { yPercent: -40 * m, opacity: 0 };
    case "zoom": return { scale: 1 - .45 * m, opacity: 0 };
    case "spin": return { scale: 1 - .5 * m, rotate: -20 * m, opacity: 0 };
    case "drop": return { y: -90 * m, rotate: 12 * m, opacity: 0 };
    case "flip": return { rotationY: 85 * m, transformPerspective: 900, opacity: 0 };
    case "pop": return { scale: .2, rotate: -14, opacity: 0 };
    case "wipe-l": return { clipPath: "inset(0% 100% 0% 0%)" };
    case "wipe-r": return { clipPath: "inset(0% 0% 0% 100%)" };
    case "wipe-t": return { clipPath: "inset(0% 0% 100% 0%)" };
    case "iris": return { clipPath: "circle(0% at 50% 50%)" };
  }
}

type EnterOptions = { trigger?: Element; start?: string; stagger?: number; delay?: number; m?: number; container?: gsap.core.Animation };

/** One-shot panel entrance. Content stays in the DOM and becomes visible without JS. */
export function enter(targets: Element | Element[], v: Enter, o: EnterOptions = {}) {
  const list = gsap.utils.toArray<Element>(targets);
  const trigger = o.trigger ?? list[0];
  if (!list.length || !trigger) return;
  const clip = isClip(v);
  const vars: gsap.TweenVars = {
    duration: clip ? .85 : .7, delay: o.delay, stagger: o.stagger,
    ease: v === "pop" || v === "spin" ? "back.out(2.2)" : clip ? "power2.inOut" : "power3.out",
    clearProps: clip ? "clipPath" : "transform,opacity",
    scrollTrigger: { trigger, start: o.start ?? (o.container ? "left 88%" : "top 86%"), once: true, containerAnimation: o.container },
  };
  if (clip) gsap.fromTo(list, start(v, 1), { ...vars, clipPath: v === "iris" ? "circle(85% at 50% 50%)" : "inset(0% 0% 0% 0%)" });
  else gsap.from(list, { ...start(v, o.m ?? 1), ...vars });
}

/** Same entrance applied to each element with its own trigger. */
export function each(targets: Element[], v: Enter | ((i: number) => Enter), o: Omit<EnterOptions, "trigger" | "stagger"> = {}) {
  targets.forEach((el, i) => enter(el, typeof v === "function" ? v(i) : v, o));
}

/** Scrubbed movement tied to an element's passage through the viewport (parallax, zoom, drift). */
export function scrub(target: Element | Element[], from: gsap.TweenVars, to: gsap.TweenVars, trigger?: Element, range: [string, string] = ["top bottom", "bottom top"]) {
  const list = gsap.utils.toArray<Element>(target);
  if (!list.length) return;
  gsap.fromTo(list, from, { ...to, ease: "none", scrollTrigger: { trigger: trigger ?? list[0], start: range[0], end: range[1], scrub: true } });
}

/** Page-to-page transition, scrubbed while the next sheet arrives. Varied by kind, never a full page flip. */
export function pageTurn(page: Element | undefined, kind: Turn) {
  if (!page) return;
  const scrollTrigger = { trigger: page, start: "top bottom", end: "top 30%", scrub: .5 };
  const pairs: Record<Turn, [gsap.TweenVars, gsap.TweenVars]> = {
    "slide-r": [{ xPercent: 10, rotate: 3 }, { xPercent: 0, rotate: 0 }],
    "slide-l": [{ xPercent: -10, rotate: -3 }, { xPercent: 0, rotate: 0 }],
    unfold: [{ rotationX: -16, transformPerspective: 1800, transformOrigin: "50% 0%", scale: .96 }, { rotationX: 0, scale: 1 }],
    ink: [{ clipPath: "circle(10% at 50% 0%)" }, { clipPath: "circle(150% at 50% 0%)" }],
  };
  const [from, to] = pairs[kind];
  gsap.fromTo(page, from, { ...to, ease: "none", scrollTrigger });
}

/** Draws SVG strokes (elements with pathLength="1") as the reader scrolls. */
export function draw(paths: Element[], trigger: Element | undefined) {
  if (!paths.length || !trigger) return;
  gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.to(paths, { strokeDashoffset: 0, ease: "none", stagger: .2, scrollTrigger: { trigger, start: "top 75%", end: "bottom 70%", scrub: .4 } });
}

/**
 * Pinned horizontal page: the panel strip travels sideways while the reader scrolls down.
 * Keyboard focus on an off-screen panel scrolls the page to it. Returns cleanup for the class and listener.
 */
export function horizontal(page: HTMLElement, track: HTMLElement, o: { navH: () => number; scrollTo: (y: number) => void; requireFit?: boolean }) {
  page.style.setProperty("--cb-nav", `${o.navH()}px`);
  page.classList.add("cb-h");
  // Text-heavy strips only go sideways when every panel fits the viewport height; otherwise keep the vertical page.
  const overflows = () => track.scrollHeight > track.clientHeight + 2 || [...track.querySelectorAll<HTMLElement>(":scope > .cb-cell .cb-face")].some(face => face.scrollHeight > face.clientHeight + 2);
  if (o.requireFit && overflows()) {
    page.classList.remove("cb-h");
    page.style.removeProperty("--cb-nav");
    return null;
  }
  const inner = () => {
    const cs = getComputedStyle(page);
    return page.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  };
  const distance = () => Math.max(0, track.scrollWidth - inner());
  const tween = gsap.to(track, {
    x: () => -distance(), ease: "none",
    scrollTrigger: { trigger: page, start: () => `top ${o.navH()}`, end: () => `+=${distance()}`, pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 },
  });
  const onFocus = (event: FocusEvent) => {
    const cell = (event.target as Element).closest<HTMLElement>(".cb-cell");
    const st = tween.scrollTrigger;
    const d = distance();
    if (!cell || !st || !d) return;
    const progress = gsap.utils.clamp(0, 1, (cell.offsetLeft - inner() * .25) / d);
    o.scrollTo(st.start + progress * (st.end - st.start));
  };
  page.addEventListener("focusin", onFocus);
  return {
    tween,
    cleanup: () => {
      page.removeEventListener("focusin", onFocus);
      page.classList.remove("cb-h");
      page.style.removeProperty("--cb-nav");
    },
  };
}
