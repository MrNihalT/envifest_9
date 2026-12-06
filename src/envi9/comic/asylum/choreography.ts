import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { draw, each, enter, horizontal, pageTurn, scrub, type Enter, type Turn } from "./comicMotion";

const DESKTOP = "(prefers-reduced-motion: no-preference) and (min-width: 1100px)";
const MOBILE = "(prefers-reduced-motion: no-preference) and (max-width: 1099px)";
const REDUCED = "(prefers-reduced-motion: reduce)";

export const chapters = ["The gates", "The transmission", "The archives", "The evidence wall", "The cell block", "The cast", "Communication", "The final page"];

type Options = { navH: () => number; scrollTo: (y: number) => void };

/** Page tracking for the progress navigator: updates the DOM directly, no React state on scroll. */
function trackPages(root: HTMLElement, pages: HTMLElement[]) {
  const nav = root.querySelector<HTMLElement>(".cb-progress");
  if (!nav) return;
  const buttons = [...nav.querySelectorAll<HTMLButtonElement>("[data-page]")];
  const now = nav.querySelector<HTMLElement>(".cb-progress-now");
  const setActive = (i: number) => {
    nav.dataset.current = String(i);
    buttons.forEach((b, j) => b.toggleAttribute("aria-current", i === j));
    if (now) now.textContent = `Page ${i + 1} / ${pages.length} · ${buttons[i]?.dataset.title ?? ""}`;
  };
  setActive(0);
  pages.forEach((page, i) => {
    const trigger = page.parentElement?.classList.contains("pin-spacer") ? page.parentElement : page;
    ScrollTrigger.create({ trigger, start: "top 55%", end: "bottom 55%", onToggle: self => self.isActive && setActive(i) });
  });
}

/** The whole /comic home movement system. Call inside useGSAP; returns the matchMedia for cleanup. */
export function choreograph(root: HTMLElement, o: Options) {
  const q = gsap.utils.selector(root);
  const one = (selector: string) => q(selector)[0] as HTMLElement | undefined;
  const pages = q(".cb-page") as HTMLElement[];
  const [cover, transmission, archive, evidence, cells, cast, contact, finale] = pages;
  const mm = gsap.matchMedia();

  /* ───────── Desktop: horizontal travel, pinned scenes, layered parallax ───────── */
  mm.add(DESKTOP, () => {
    // 1 · Cover: the camera pushes into the gate while the panels drift apart at different speeds.
    const leave = (): ScrollTrigger.Vars => ({ trigger: cover, start: "top top", end: "bottom top", scrub: true });
    gsap.to(q(".cb-bg-gate"), { scale: 1.4, yPercent: 10, ease: "none", scrollTrigger: leave() });
    q(".cb-title-line").forEach((line, i) => gsap.to(line, { y: -60 * (i + 1), x: 18 * i, ease: "none", scrollTrigger: leave() }));
    gsap.to(q(".cb-intro-panel"), { xPercent: 55, rotate: 6, ease: "none", scrollTrigger: leave() });
    gsap.to(q(".cb-bomb-panel"), { xPercent: 38, rotate: -5, ease: "none", scrollTrigger: leave() });
    gsap.to(q(".cb-bomb-boom"), { rotate: 140, scale: 1.2, ease: "none", scrollTrigger: leave() });
    gsap.to(q(".cb-ticket-panel"), { yPercent: 55, rotate: -1.5, ease: "none", scrollTrigger: leave() });

    // 2 · Transmission: the sheet slides in; monitor and corridor arrive from opposite sides, captions pop.
    pageTurn(transmission, "slide-r");
    const corridor = one(".cb-corridor-panel");
    enter(q("#asy-intro .cb-monitor"), "left");
    enter(q(".cb-corridor-panel"), "wipe-r");
    scrub(q(".cb-bg-hall"), { yPercent: -7, scale: 1.18 }, { yPercent: 7, scale: 1.18 }, corridor);
    enter(q(".cb-corridor-copy > *"), "pop", { trigger: corridor, stagger: .14, delay: .35 });
    enter(q(".cb-clipping"), "drop", { trigger: corridor, delay: .7 });
    enter(q("#asy-intro .cb-stat"), "spin", { stagger: .1 });
    scrub(q(".cb-stat .cb-bg-stat"), { yPercent: 12, scale: 1.25 }, { yPercent: -12, scale: 1.25 }, one("#asy-intro .cb-stat"));

    // 3 · Archives: a pinned horizontal film strip; frames enter as they slide into view.
    const track = archive?.querySelector<HTMLElement>(".cb-grid");
    let cleanup = () => {};
    if (archive && track) {
      const strip = horizontal(archive, track, o);
      cleanup = strip.cleanup;
      const cellsInStrip = [...track.querySelectorAll<HTMLElement>(":scope > .cb-cell")];
      enter(cellsInStrip.slice(0, 2), "up", { trigger: archive, start: "top 70%", stagger: .12 });
      const variety: Enter[] = ["down", "flip", "up", "zoom", "spin"];
      cellsInStrip.slice(2).forEach((cell, i) => enter(cell, variety[i % variety.length], { container: strip.tween }));
    }

    // 4 · Evidence wall: the sheet unfolds; pins drift by column; the red string draws itself.
    pageTurn(evidence, "unfold");
    enter(q(".cb-ev-title"), "left");
    enter(q(".cb-ev-banner"), "wipe-l");
    scrub(q(".cb-ev-banner .cb-bg"), { scale: 1.35 }, { scale: 1 }, one(".cb-ev-banner"), ["top bottom", "bottom 35%"]);
    enter(q(".cb-ev-paper"), "drop");
    enter(q(".cb-ev-cctv"), "iris", { delay: .15 });
    enter(q(".cb-ev-notes"), "right", { delay: .25 });
    enter(q(".cb-ev-notes-list li"), "wipe-l", { trigger: one(".cb-ev-notes"), stagger: .35, delay: .7 });
    const board = one(".cb-board-panel");
    const pins = q(".cb-pin") as HTMLElement[];
    const columns = [...new Set(pins.map(p => Math.round(p.offsetLeft)))].sort((a, b) => a - b);
    const speeds = [-40, 55, -70, 35, -55];
    pins.forEach(p => gsap.to(p, { y: speeds[columns.indexOf(Math.round(p.offsetLeft)) % speeds.length], ease: "none", scrollTrigger: { trigger: board, start: "top bottom", end: "bottom top", scrub: true } }));
    each(q(".cb-pin-btn"), "drop", { m: .7 });
    draw(q(".cb-strings polyline"), board);
    scrub(q(".cb-board-sky"), { yPercent: -15 }, { yPercent: 15 }, board);

    // 5 · Cell block: the sheet slides from the left; every cell breaks in from a different side.
    pageTurn(cells, "slide-l");
    enter(q(".cb-cells-title"), "spin");
    const doors: Enter[] = ["left", "right", "up", "zoom", "down", "wipe-l"];
    each(q(".cb-event"), i => doors[i % doors.length]);
    enter(q(".cb-db"), "right");

    // 6 · Cast: ink spreads across the sheet; plaques are nailed up one by one; mugshots flip in.
    pageTurn(cast, "ink");
    const wall = one(".cb-wall");
    enter(q(".cb-wall"), "wipe-t");
    enter(q(".cb-plaques > li"), "drop", { trigger: wall, stagger: .1, delay: .45 });
    scrub(q(".cb-bg-wall"), { yPercent: -8, scale: 1.2 }, { yPercent: 8, scale: 1.2 }, wall);
    enter(q(".cb-ad"), "spin");
    enter(q(".cb-cast-title"), "right");
    gsap.from(q(".cb-cutout-joker"), { yPercent: 70, opacity: 0, duration: .9, delay: .35, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: { trigger: one(".cb-cast-title"), start: "top 80%", once: true } });
    enter(q(".cb-roster-panel"), "up");
    enter(q(".cb-mug, .cb-casting > *"), "flip", { trigger: one(".cb-roster-panel"), stagger: .07, delay: .3 });

    // 7 · Communication: the advert is announced; the hotline rings in; the map irises open.
    pageTurn(contact, "slide-r");
    enter(q(".cb-advert"), "zoom");
    enter(q(".cb-hotline"), "right");
    enter(q(".cb-hotline-photo"), "drop", { trigger: one(".cb-hotline"), delay: .45 });
    enter(q(".cb-location"), "up");
    scrub(q(".cb-bg-overlook"), { yPercent: -10, scale: 1.2 }, { yPercent: 10, scale: 1.2 }, one(".cb-location"));
    enter(q(".cb-map-panel"), "iris");

    // 8 · Finale: pinned splash; ink pulls back from the centre as the art zooms out to full size.
    const ink = one(".cb-splash-ink");
    if (finale && ink) {
      gsap.set(ink, { opacity: 1, "--r": "0%" });
      gsap.timeline({ scrollTrigger: { trigger: finale, start: "center center", end: "+=70%", pin: true, scrub: .6, anticipatePin: 1 } })
        .to(ink, { "--r": "130%", ease: "power1.in" }, 0)
        .fromTo(q(".cb-bg-splash"), { scale: 1.6 }, { scale: 1, ease: "none" }, 0)
        .from(q(".cb-splash-title"), { scale: 1.7, rotate: -8, ease: "power2.out" }, .1)
        .from(q(".cb-splash-grin"), { scale: 0, rotate: -90, ease: "back.out(2)", duration: .3 }, .35);
    }

    // Sound effects burst into the scene everywhere else.
    each(q(".cb-sfx-pop"), "pop", { start: "top 88%" });
    gsap.fromTo(q(".cb-progress-fill"), { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true } });

    trackPages(root, pages);
    return cleanup;
  });

  /* ───────── Mobile / tablet: native vertical scroll, small reveals, a swipeable archive reel ───────── */
  mm.add(MOBILE, () => {
    const m = .35;
    const ways: Enter[] = ["left", "up", "right", "zoom"];
    q(".cb-page:not(.cb-page-cover) .cb-cell").forEach((cell, i) => enter(cell, ways[i % ways.length], { m }));
    each(q(".cb-pin-btn"), "drop", { m });
    each(q(".cb-sfx-pop"), "pop");
    enter(q(".cb-ev-notes-list li"), "wipe-l", { trigger: one(".cb-ev-notes"), stagger: .3, delay: .4 });
    q(".cb-bg-hall, .cb-bg-wall, .cb-bg-overlook, .cb-bg-gate").forEach(img => scrub(img, { yPercent: -4, scale: 1.1 }, { yPercent: 4, scale: 1.1 }, img.parentElement ?? undefined));
    gsap.fromTo(q(".cb-progress-bar"), { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true } });
    trackPages(root, pages);
  });

  /* ───────── Reduced motion: no movement; navigation and page tracking still work ───────── */
  mm.add(REDUCED, () => trackPages(root, pages));

  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  return mm;
}

/**
 * Generic movement engine for the other /comic views (events directory, case files).
 * Reads the page markup instead of hand-written timelines:
 *  - .cb-page[data-turn] picks the page transition (otherwise turns rotate through a varied set);
 *  - .cb-page[data-horizontal] becomes a pinned sideways strip on desktop (data-horizontal="fit": only if its panels fit);
 *  - [data-enter] panels enter with that variant; img[data-drift] gets parallax; .cb-sfx-pop bursts in.
 */
export function autoChoreograph(root: HTMLElement, o: Options) {
  const q = gsap.utils.selector(root);
  const pages = q(".cb-page") as HTMLElement[];
  const turns: Turn[] = ["slide-r", "unfold", "slide-l", "ink"];
  const strip: Enter[] = ["down", "flip", "up", "zoom", "spin"];
  const mm = gsap.matchMedia();

  mm.add(DESKTOP, () => {
    const cleanups: (() => void)[] = [];
    pages.forEach((page, i) => {
      if (i > 0) pageTurn(page, (page.dataset.turn as Turn | undefined) ?? turns[(i - 1) % turns.length]);
      const track = page.querySelector<HTMLElement>(".cb-grid");
      if (page.dataset.horizontal === undefined || !track) return;
      const h = horizontal(page, track, { ...o, requireFit: page.dataset.horizontal === "fit" });
      if (!h) return;
      cleanups.push(h.cleanup);
      [...track.querySelectorAll<HTMLElement>(":scope > .cb-cell")].forEach((cell, j) => j < 2
        ? enter(cell, "up", { trigger: page, start: "top 70%", delay: j * .12 })
        : enter(cell, strip[j % strip.length], { container: h.tween }));
    });
    (q("[data-enter]") as HTMLElement[]).filter(el => !el.closest(".cb-h")).forEach(el => enter(el, el.dataset.enter as Enter));
    (q("img[data-drift]") as HTMLElement[]).forEach(img => scrub(img, { yPercent: -8, scale: 1.2 }, { yPercent: 8, scale: 1.2 }, img.closest(".cb-cell") ?? undefined));
    each(q(".cb-sfx-pop"), "pop", { start: "top 90%" });
    gsap.fromTo(q(".cb-progress-fill"), { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true } });
    trackPages(root, pages);
    return () => cleanups.forEach(clean => clean());
  });

  mm.add(MOBILE, () => {
    (q("[data-enter]") as HTMLElement[]).forEach(el => enter(el, el.dataset.enter as Enter, { m: .35 }));
    (q("img[data-drift]") as HTMLElement[]).forEach(img => scrub(img, { yPercent: -4, scale: 1.1 }, { yPercent: 4, scale: 1.1 }, img.closest(".cb-cell") ?? undefined));
    each(q(".cb-sfx-pop"), "pop");
    gsap.fromTo(q(".cb-progress-bar"), { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true } });
    trackPages(root, pages);
  });

  mm.add(REDUCED, () => trackPages(root, pages));

  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  return mm;
}
