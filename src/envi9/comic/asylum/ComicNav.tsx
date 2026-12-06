import { useRef } from "react";
import type { LenisRef } from "./comicHooks";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Page navigator for any /comic view: a numbered strip on desktop, a previous/next pill on phones.
 * The active page is written to the DOM by the choreography (no React state on scroll).
 */
export function ComicProgress({ chapters, lenisRef }: { chapters: string[]; lenisRef: LenisRef }) {
  const nav = useRef<HTMLElement>(null);
  const go = (i: number) => {
    const pages = nav.current?.closest(".cb-book")?.querySelectorAll<HTMLElement>(".cb-page");
    const page = pages?.[Math.max(0, Math.min(i, pages.length - 1))];
    if (!page) return;
    const target = page.parentElement?.classList.contains("pin-spacer") ? page.parentElement : page;
    const offset = -(document.querySelector<HTMLElement>(".asy-nav")?.offsetHeight ?? 0);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (lenisRef.current) lenisRef.current.scrollTo(target, { offset, immediate: reduced });
    else target.scrollIntoView();
  };
  const step = (delta: number) => go(Number(nav.current?.dataset.current ?? 0) + delta);
  if (chapters.length < 2) return null;
  return <nav ref={nav} className="cb-progress" aria-label="Comic pages" data-current="0">
    <ol className="cb-progress-strip">
      {chapters.map((title, i) => <li key={title}>
        <button type="button" data-page={i} data-title={title} onClick={() => go(i)} aria-label={`Page ${i + 1}: ${title}`}>
          <span aria-hidden="true">{i + 1}</span><span className="cb-progress-tip" aria-hidden="true">{title}</span>
        </button>
      </li>)}
    </ol>
    <span className="cb-progress-rail" aria-hidden="true"><span className="cb-progress-fill" /></span>
    <div className="cb-progress-pill">
      <button type="button" onClick={() => step(-1)} aria-label="Previous page"><ChevronLeft aria-hidden="true" size={20} /></button>
      <span className="cb-progress-now">Page 1 / {chapters.length} · {chapters[0]}</span>
      <button type="button" onClick={() => step(1)} aria-label="Next page"><ChevronRight aria-hidden="true" size={20} /></button>
      <span className="cb-progress-bar" aria-hidden="true" />
    </div>
  </nav>;
}
