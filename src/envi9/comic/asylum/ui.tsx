import type { AnchorHTMLAttributes, ReactNode } from "react";
import { PageLink } from "./link";
import { statusLabel, type Status } from "./eventModel";

export function SectionHead({ code, title, id, lead, align = "left" }: { code: string; title: ReactNode; id: string; lead?: ReactNode; align?: "left" | "center" }) {
  return <header className={`asy-head asy-head-${align}`}>
    <p className="asy-code">{code}</p>
    <h2 id={id} className="asy-display">{title}</h2>
    {lead && <p className="asy-lead">{lead}</p>}
  </header>;
}

/** Visibly marks a value the organizers have not supplied yet. */
export function Pending({ children = "Pending" }: { children?: ReactNode }) {
  return <span className="asy-pending">{children}</span>;
}

export function Bubble({ children, tail = "left", className = "" }: { children: ReactNode; tail?: "left" | "right" | "down"; className?: string }) {
  return <div className={`asy-bubble asy-tail-${tail} ${className}`}>{children}</div>;
}

export function StatusTag({ status }: { status: Status }) {
  return <span className={`asy-status asy-status-${status}`}><span className="asy-status-dot" aria-hidden="true" />{statusLabel[status]}</span>;
}

function starPoints(spikes: number, outer: number, inner: number) {
  return Array.from({ length: spikes * 2 }, (_, i) => {
    const radius = i % 2 ? inner : outer;
    const angle = (Math.PI * i) / spikes - Math.PI / 2;
    return `${(50 + Math.cos(angle) * radius).toFixed(2)},${(50 + Math.sin(angle) * radius).toFixed(2)}`;
  }).join(" ");
}
const ctaPoints = starPoints(18, 49, 41);

type BurstProps = { children: ReactNode; className?: string } & ({ to: string; href?: never; onClick?: never } | { href: string; to?: never; onClick?: AnchorHTMLAttributes<HTMLAnchorElement>["onClick"] });

/** Red comic-burst call to action. Internal routes use PageLink; anchors use a plain link. */
export function BurstLink({ children, className = "", ...target }: BurstProps) {
  const content = <>
    <svg className="asy-burst-shape" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polygon className="asy-burst-shadow" points={ctaPoints} />
      <polygon className="asy-burst-face" points={ctaPoints} />
    </svg>
    <span>{children}</span>
  </>;
  return "to" in target && target.to
    ? <PageLink className={`asy-burst ${className}`} to={target.to}>{content}</PageLink>
    : <a className={`asy-burst ${className}`} href={target.href} onClick={target.onClick}>{content}</a>;
}

/** Original wild-card mark: a three-point jester cap on a tilted playing card. */
export function JesterCard({ className = "", size = 32 }: { className?: string; size?: number }) {
  return <svg className={className} width={size} height={size * 1.3} viewBox="0 0 40 52" aria-hidden="true">
    <rect x="3" y="3" width="34" height="46" rx="3" fill="#f5f5f5" stroke="#0d0d0d" strokeWidth="3" transform="rotate(-6 20 26)" />
    <path d="M9 34 L12 16 L18 27 L20 12 L22 27 L28 16 L31 34 Z" fill="#ab5dee" stroke="#0d0d0d" strokeWidth="2.4" strokeLinejoin="round" />
    <circle cx="12" cy="15" r="2.6" fill="#1ddd33" stroke="#0d0d0d" strokeWidth="1.6" />
    <circle cx="20" cy="11" r="2.6" fill="#e3102b" stroke="#0d0d0d" strokeWidth="1.6" />
    <circle cx="28" cy="15" r="2.6" fill="#1ddd33" stroke="#0d0d0d" strokeWidth="1.6" />
    <rect x="9" y="34" width="22" height="5" fill="#4b1a7a" stroke="#0d0d0d" strokeWidth="2" />
  </svg>;
}

/** Original theatrical grin used as a stamp and empty-state mark. */
export function GrinMark({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 120 80" aria-hidden="true">
    <path d="M8 22 Q60 92 112 22 Q92 40 60 42 Q28 40 8 22 Z" fill="#e3102b" stroke="#0d0d0d" strokeWidth="5" strokeLinejoin="round" />
    <path d="M22 32 L30 44 M38 39 L42 50 M60 42 L60 54 M82 39 L78 50 M98 32 L90 44" stroke="#0d0d0d" strokeWidth="4" strokeLinecap="round" />
    <path d="M4 16 L14 26 M116 16 L106 26" stroke="#0d0d0d" strokeWidth="5" strokeLinecap="round" />
  </svg>;
}

const suit = ["♠", "♥", "♣", "♦"];
const suitFor = (n: number) => suit[(n - 1) % 4];

/** Cell-door illustration for an event: iron door, barred window, number plate, category glyph. */
export function CellDoor({ number, label, tone }: { number: number; label: string; tone: "purple" | "paper" }) {
  const face = tone === "purple" ? "#29143b" : "#2a2530";
  return <svg className="asy-cell-art" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="320" height="200" fill="#100d13" />
    <rect x="0" y="0" width="320" height="200" fill="url(#asy-dots)" opacity=".5" />
    <path d="M70 200 V42 Q160 -6 250 42 V200 Z" fill={face} stroke="#0d0d0d" strokeWidth="6" />
    <path d="M86 200 V54 Q160 14 234 54 V200" fill="none" stroke="#4b1a7a" strokeWidth="3" />
    <rect x="120" y="56" width="80" height="50" fill="#0d0d0d" stroke="#0d0d0d" strokeWidth="4" />
    <rect className="asy-cell-glow" x="124" y="60" width="72" height="42" fill="#1ddd33" opacity=".22" />
    {[136, 152, 168, 184].map(x => <rect key={x} x={x - 3} y="56" width="6" height="50" fill="#6b6470" stroke="#0d0d0d" strokeWidth="2" />)}
    {[96, 224].map(x => [70, 120, 170].map(y => <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#6b6470" stroke="#0d0d0d" strokeWidth="2" />))}
    <rect x="132" y="122" width="56" height="30" fill="#f5f5f5" stroke="#0d0d0d" strokeWidth="4" transform="rotate(-3 160 137)" />
    <text x="160" y="145" textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize="24" fill="#0d0d0d" transform="rotate(-3 160 137)">{String(number).padStart(2, "0")}</text>
    <text x="160" y="186" textAnchor="middle" fontFamily="Space Mono, monospace" fontSize="11" letterSpacing="2" fill="#c5c5c5">{label.toUpperCase()}</text>
    <text x="30" y="40" fontSize="30" fill="#ab5dee" stroke="#0d0d0d" strokeWidth="2">{suitFor(number)}</text>
  </svg>;
}

/** Shared SVG patterns referenced by the illustrations (rendered once per page). */
export function SvgDefs() {
  return <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
    <defs>
      <pattern id="asy-dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.4" fill="#4b1a7a" /></pattern>
      <pattern id="asy-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="10" stroke="#0d0d0d" strokeWidth="3" /></pattern>
      <radialGradient id="asy-moon-glow"><stop offset="0" stopColor="#be80ff" stopOpacity=".55" /><stop offset="1" stopColor="#be80ff" stopOpacity="0" /></radialGradient>
    </defs>
  </svg>;
}
