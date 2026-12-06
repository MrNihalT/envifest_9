import type { CSSProperties, ElementType, ReactNode } from "react";
import { siteConfig } from "./data/siteConfig";
import type { Enter, Turn } from "./comicMotion";

/**
 * Comic-page building blocks for /comic. A page is a gutter grid; a panel is an inked, angled frame
 * (clip-path, no filters) placed on that grid. Overlays (bubbles, captions, sound effects) live outside
 * the clipped frame so they can break across panel borders.
 */

export type Shape = "rect" | "slant-r" | "slant-l" | "wedge-t" | "wedge-b" | "jag-r" | "jag-l" | "kite" | "lean" | "torn";
export type Tone = "ink" | "night" | "purple" | "deep" | "paper" | "red" | "green";

/** Grid placement: desktop columns of 12, mobile columns of 6. Rows are flexible units. */
export type Span = { c: number; r?: number; cs?: number; rs?: number; tc?: number; tr?: number; mc?: number; mr?: number };

type PanelProps = {
  span: Span;
  shape?: Shape;
  tone?: Tone;
  tilt?: number;
  /** Small panel number in the corner, like a printed page sequence. */
  num?: number | string;
  bleed?: boolean;
  interactive?: boolean;
  className?: string;
  faceClassName?: string;
  overlay?: ReactNode;
  as?: ElementType;
  id?: string;
  labelledBy?: string;
  /** Entrance used by the movement engine (comicMotion.enter). */
  enter?: Enter;
  children?: ReactNode;
};

export function Panel({ span, shape = "rect", tone = "night", tilt = 0, num, bleed = false, interactive = false, className = "", faceClassName = "", overlay, as: Tag = "div", id, labelledBy, enter, children }: PanelProps) {
  const style = {
    "--c": span.c, "--r": span.r ?? 2, "--tc": span.tc ?? span.c, "--tr": span.tr ?? span.r ?? 2,
    "--mc": span.mc ?? 6, "--mr": span.mr ?? span.r ?? 2, "--tilt": `${tilt}deg`,
    ...(span.cs ? { "--cs": span.cs } : {}), ...(span.rs ? { "--rs": span.rs } : {}),
  } as CSSProperties;
  return <Tag id={id} aria-labelledby={labelledBy} data-enter={enter} className={`cb-cell cb-shape-${shape}${span.cs ? " cb-placed" : ""}${interactive ? " cb-interactive" : ""} ${className}`} style={style}>
    <div className={`cb-frame cb-tone-${tone}`}>
      <div className={`cb-face${bleed ? " cb-bleed" : ""} ${faceClassName}`}>{children}</div>
    </div>
    {num !== undefined && <span className="cb-num" aria-hidden="true">{num}</span>}
    {overlay}
  </Tag>;
}

/** One printed comic page: header strip, panel grid, page number and an optional "continued" caption. */
export function ComicPage({ id, number, title, labelledBy, next, children, className = "", tabIndex, as: Tag = "section", turn, horizontal = false }: { id?: string; number: number; title: string; labelledBy: string; next?: string; children: ReactNode; className?: string; tabIndex?: number; as?: ElementType; turn?: Turn; horizontal?: boolean | "fit" }) {
  const issue = siteConfig.edition.padStart(2, "0");
  return <Tag id={id} className={`cb-page ${className}`} aria-labelledby={labelledBy} tabIndex={tabIndex} data-turn={turn} data-horizontal={horizontal === "fit" ? "fit" : horizontal || undefined}>
    <p className="cb-page-head" aria-hidden="true"><span>{siteConfig.festivalName} · Issue #{issue}</span><span>{title}</span><span>Page {String(number).padStart(2, "0")}</span></p>
    <div className="cb-grid">{children}</div>
    {next && <p className="cb-next" aria-hidden="true">{next}</p>}
    <span className="cb-folio" aria-hidden="true">{number}</span>
  </Tag>;
}

/** Narration box: the rectangular yellow-white caption comics use for a narrator's voice. */
export function Caption({ children, tone = "paper", className = "", style }: { children: ReactNode; tone?: "paper" | "green" | "red" | "ink"; className?: string; style?: CSSProperties }) {
  return <div className={`cb-caption cb-caption-${tone} ${className}`} style={style}>{children}</div>;
}

/** Sound-effect lettering. Decorative: hidden from assistive technology. */
export function Sfx({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return <span className={`cb-sfx ${className}`} style={style} aria-hidden="true">{children}</span>;
}

/** Hand-drawn arrow annotation. */
export function InkArrow({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <svg className={`cb-arrow ${className}`} style={style} viewBox="0 0 120 70" aria-hidden="true" focusable="false">
    <path d="M6 58 C 30 10, 70 4, 104 26" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    <path d="M90 12 L106 27 L86 36" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

const star = (spikes: number, outer: number, inner: number) => Array.from({ length: spikes * 2 }, (_, i) => {
  const radius = i % 2 ? inner : outer;
  const angle = (Math.PI * i) / spikes - Math.PI / 2;
  return `${(50 + Math.cos(angle) * radius).toFixed(1)},${(50 + Math.sin(angle) * radius).toFixed(1)}`;
}).join(" ");
const boom = star(13, 49, 33);

/** Jagged explosion shape behind numbers and shouts. */
export function Boom({ className = "", fill = "#1ddd33" }: { className?: string; fill?: string }) {
  return <svg className={`cb-boom ${className}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <polygon points={boom} fill="#0d0d0d" transform="translate(3 3)" />
    <polygon points={boom} fill={fill} stroke="#0d0d0d" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
  </svg>;
}

/** Full-bleed photographic layer inside a panel face. Decorative unless alt text is given. */
export function Backdrop({ src, pos = "50% 50%", className = "", alt = "", eager = false, drift = false }: { src: string; pos?: string; className?: string; alt?: string; eager?: boolean; drift?: boolean }) {
  return <img className={`cb-bg ${className}`} src={src} alt={alt} aria-hidden={alt ? undefined : true} loading={eager ? "eager" : "lazy"} decoding="async" style={{ objectPosition: pos }} data-drift={drift || undefined} />;
}
