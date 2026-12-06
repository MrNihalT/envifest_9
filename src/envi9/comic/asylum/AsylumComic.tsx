import { useLayoutEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "@fontsource/bangers/latin-400.css";
import "@fontsource/permanent-marker/latin-400.css";
import "@fontsource/comic-neue/latin-400.css";
import "@fontsource/comic-neue/latin-700.css";
import "@fontsource/space-mono/latin-400.css";
import "@fontsource/space-mono/latin-700.css";
import { AsylumFooter, AsylumNav } from "./Chrome";
import { AsylumHome } from "./Home";
import { EventCaseFile, EventsDirectory } from "./EventsPages";
import { findCase } from "./eventModel";
import { siteConfig } from "./data/siteConfig";
import { useComicRoute } from "./routes";
import { SvgDefs } from "./ui";
import "./asylum.css";

/** ARKHAM edition of ENVI 9: a self-contained site that only exists under /comic. */
export function AsylumComic() {
  const { route, key } = useComicRoute();
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;
  const first = useRef(true);

  useLayoutEffect(() => {
    const name = siteConfig.festivalName;
    document.title = route.view === "events" ? `All experiments — ${name} Arkham edition`
      : route.view === "event" ? `${findCase(route.slug)?.title ?? "File not found"} — ${name} Arkham edition`
      : `${name} — Arkham edition (design study)`;

    const hash = location.hash.slice(1);
    const target = hash ? document.getElementById(hash) : null;
    const header = document.querySelector<HTMLElement>(".asy-nav")?.offsetHeight ?? 0;
    const top = target ? target.getBoundingClientRect().top + window.scrollY - header : 0;
    if (first.current && !target) { first.current = false; return; }
    first.current = false;
    window.scrollTo(0, top);
    lenisRef.current?.resize();
    lenisRef.current?.scrollTo(top, { immediate: true, force: true });
    ScrollTrigger.refresh();
    (target ?? document.getElementById("asy-main"))?.focus({ preventScroll: true });
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div className="asy-page">
    <a className="asy-skip" href="#asy-main">Skip to content</a>
    <SvgDefs />
    <div className="asy-grain" aria-hidden="true" />
    <AsylumNav route={route} />
    <main id="asy-main" tabIndex={-1}>
      {route.view === "home" ? <AsylumHome /> : route.view === "events" ? <EventsDirectory /> : <EventCaseFile key={route.slug} slug={route.slug} />}
    </main>
    <AsylumFooter route={route} />
  </div>;
}
