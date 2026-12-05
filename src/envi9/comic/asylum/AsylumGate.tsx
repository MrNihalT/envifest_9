/**
 * Original ink illustration of the asylum gate, drawn in SVG (no third-party artwork).
 * Layers carry data-depth for the hero parallax; the gate leaves open on "Enter the asylum".
 */
const windowColumns = [210, 250, 460, 500, 540, 680, 920, 1040, 1080, 1320, 1360];
const lit: Record<string, string> = { "250-420": "#1ddd33", "500-500": "#be80ff", "1080-420": "#be80ff", "1320-500": "#1ddd33", "680-500": "#be80ff", "460-420": "#1ddd33" };
const flicker = new Set(["500-500", "1320-500"]);

function GothicWindow({ x, y }: { x: number; y: number }) {
  const key = `${x}-${y}`;
  const color = lit[key];
  return <path className={flicker.has(key) ? "asy-flicker" : undefined}
    d={`M${x} ${y + 46} V${y + 12} Q${x + 12} ${y - 6} ${x + 24} ${y + 12} V${y + 46} Z`}
    fill={color ?? "#0d0d0d"} fillOpacity={color ? 0.85 : 1} stroke="#0d0d0d" strokeWidth="4" />;
}

function GateLeaf({ side }: { side: "left" | "right" }) {
  const x0 = side === "left" ? 642 : 800;
  const bars = Array.from({ length: 8 }, (_, i) => x0 + 10 + i * 20);
  return <g className={`asy-gate-leaf asy-gate-${side}`}>
    <rect x={x0} y="560" width="158" height="220" fill="none" stroke="#0d0d0d" strokeWidth="8" />
    {bars.map(x => <g key={x}>
      <line x1={x} y1="540" x2={x} y2="780" stroke="#1a1420" strokeWidth="7" />
      <line x1={x} y1="540" x2={x} y2="780" stroke="#0d0d0d" strokeWidth="2" strokeDasharray="0" opacity=".6" />
      <path d={`M${x - 7} 546 L${x} 528 L${x + 7} 546 Z`} fill="#1a1420" stroke="#0d0d0d" strokeWidth="2" />
    </g>)}
    <rect x={x0} y="616" width="158" height="10" fill="#1a1420" stroke="#0d0d0d" strokeWidth="3" />
    <rect x={x0} y="716" width="158" height="10" fill="#1a1420" stroke="#0d0d0d" strokeWidth="3" />
    <circle cx={side === "left" ? 790 : 810} cy="672" r="9" fill="#e3102b" stroke="#0d0d0d" strokeWidth="3" />
  </g>;
}

export function AsylumGate() {
  return <svg className="asy-gate-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    <g data-depth="0.15">
      <circle cx="1210" cy="190" r="210" fill="url(#asy-moon-glow)" />
      <circle cx="1210" cy="190" r="92" fill="#e9e3e9" stroke="#0d0d0d" strokeWidth="6" />
      <circle cx="1210" cy="190" r="92" fill="url(#asy-dots)" opacity=".7" />
      <path d="M1170 150 a14 14 0 1 0 1 0 M1240 220 a9 9 0 1 0 1 0" fill="none" stroke="#c5c5c5" strokeWidth="4" />
      <path d="M-20 250 Q180 200 380 250 T780 240 L780 280 Q560 310 380 290 T-20 300 Z" fill="#29143b" stroke="#0d0d0d" strokeWidth="4" opacity=".9" />
      <path d="M980 330 Q1180 280 1380 320 T1640 300 L1640 350 Q1420 370 1200 350 T980 360 Z" fill="#29143b" stroke="#0d0d0d" strokeWidth="4" opacity=".9" />
      {[[120, 90], [420, 60], [700, 120], [940, 70], [1480, 100], [1520, 260]].map(([x, y]) => <path key={x} d={`M${x} ${y - 6} V${y + 6} M${x - 6} ${y} H${x + 6}`} stroke="#be80ff" strokeWidth="2" />)}
    </g>

    <g data-depth="0.3">
      <path d="M150 660 V380 H300 V262 L360 168 L420 262 V380 H620 V318 L800 214 L980 318 V380 H1140 V240 L1200 146 L1260 240 V380 H1450 V660 Z"
        fill="#1b0f27" stroke="#0d0d0d" strokeWidth="8" strokeLinejoin="round" />
      <path d="M150 660 V380 H300 V262 L360 168 L420 262 V380 H620 V318 L800 214 L980 318 V380 H1140 V240 L1200 146 L1260 240 V380 H1450 V660 Z" fill="url(#asy-hatch)" opacity=".35" />
      <path d="M360 168 V120 M1200 146 V92 M800 214 V176" stroke="#0d0d0d" strokeWidth="6" />
      <path d="M1188 100 H1212 M348 130 H372" stroke="#0d0d0d" strokeWidth="5" />
      <circle cx="800" cy="316" r="44" fill="#0d0d0d" stroke="#0d0d0d" strokeWidth="6" />
      <circle className="asy-flicker-slow" cx="800" cy="316" r="34" fill="#ab5dee" opacity=".55" />
      <path d="M800 282 V350 M766 316 H834 M776 292 L824 340 M824 292 L776 340" stroke="#0d0d0d" strokeWidth="5" />
      {windowColumns.flatMap(x => [420, 500].map(y => <GothicWindow key={`${x}-${y}`} x={x} y={y} />))}
      <rect x="342" y="300" width="36" height="52" fill="#1ddd33" opacity=".7" stroke="#0d0d0d" strokeWidth="4" className="asy-flicker" />
      <rect x="1182" y="280" width="36" height="52" fill="#0d0d0d" stroke="#0d0d0d" strokeWidth="4" />
    </g>

    <g data-depth="0.55">
      <path d="M0 900 V700 Q400 660 640 690 L960 690 Q1200 660 1600 700 V900 Z" fill="#100d13" stroke="#0d0d0d" strokeWidth="6" />
      <path d="M690 900 L742 780 H858 L910 900 Z" fill="#29143b" stroke="#0d0d0d" strokeWidth="5" />
      <path d="M0 600 H560 V780 H0 Z M1040 600 H1600 V780 H1040 Z" fill="#231a2b" stroke="#0d0d0d" strokeWidth="7" />
      {[628, 660, 692, 724, 756].map((y, row) => <g key={y} stroke="#0d0d0d" strokeWidth="3" opacity=".8">
        <line x1="0" y1={y} x2="560" y2={y} /><line x1="1040" y1={y} x2="1600" y2={y} />
        {Array.from({ length: 9 }, (_, i) => i * 64 + (row % 2) * 32).map(x => <g key={x}>
          <line x1={x} y1={y - 28} x2={x} y2={y} /><line x1={1040 + x} y1={y - 28} x2={1040 + x} y2={y} />
        </g>)}
      </g>)}
      <path d="M210 600 L250 660 L230 700 M1300 600 L1270 650 L1310 700" stroke="#0d0d0d" strokeWidth="4" fill="none" />

      <rect x="560" y="430" width="82" height="352" fill="#2e2438" stroke="#0d0d0d" strokeWidth="8" />
      <rect x="958" y="430" width="82" height="352" fill="#2e2438" stroke="#0d0d0d" strokeWidth="8" />
      <rect x="560" y="430" width="82" height="352" fill="url(#asy-hatch)" opacity=".3" />
      <rect x="958" y="430" width="82" height="352" fill="url(#asy-hatch)" opacity=".3" />
      <rect x="548" y="410" width="106" height="26" fill="#3a2e45" stroke="#0d0d0d" strokeWidth="7" />
      <rect x="946" y="410" width="106" height="26" fill="#3a2e45" stroke="#0d0d0d" strokeWidth="7" />
      <path d="M582 410 V378 H620 V410 M980 410 V378 H1018 V410" fill="#0d0d0d" stroke="#0d0d0d" strokeWidth="4" />
      <circle className="asy-lamp" cx="601" cy="368" r="13" fill="#1ddd33" stroke="#0d0d0d" strokeWidth="4" />
      <circle className="asy-lamp" cx="999" cy="368" r="13" fill="#1ddd33" stroke="#0d0d0d" strokeWidth="4" />

      <path d="M642 560 Q800 430 958 560" fill="none" stroke="#0d0d0d" strokeWidth="18" />
      <path d="M642 560 Q800 430 958 560" fill="none" stroke="#2e2438" strokeWidth="8" />
      <g transform="rotate(-3 800 478)">
        <rect x="714" y="456" width="172" height="46" fill="#e9e3e9" stroke="#0d0d0d" strokeWidth="6" />
        <text x="800" y="492" textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize="38" letterSpacing="4" fill="#0d0d0d">ARKHAM</text>
        <path d="M852 456 L866 474 L858 502" stroke="#0d0d0d" strokeWidth="3" fill="none" />
      </g>
      <g transform="translate(800 532)">
        <circle r="26" fill="#4b1a7a" stroke="#0d0d0d" strokeWidth="6" />
        <path d="M-15 8 L-11 -12 L-4 2 L0 -16 L4 2 L11 -12 L15 8 Z" fill="#ab5dee" stroke="#0d0d0d" strokeWidth="3" strokeLinejoin="round" />
      </g>

      <GateLeaf side="left" />
      <GateLeaf side="right" />

      <g transform="rotate(8 1170 690)">
        <line x1="1170" y1="690" x2="1170" y2="820" stroke="#0d0d0d" strokeWidth="10" />
        <rect x="1090" y="636" width="160" height="66" fill="#e3102b" stroke="#0d0d0d" strokeWidth="6" />
        <text x="1170" y="664" textAnchor="middle" fontFamily="Space Mono, monospace" fontWeight="700" fontSize="16" fill="#f5f5f5">RESTRICTED</text>
        <text x="1170" y="688" textAnchor="middle" fontFamily="Space Mono, monospace" fontSize="12" fill="#f5f5f5">AUTHORISED ONLY</text>
        <path d="M1226 636 L1250 636 L1250 660 Z" fill="#0d0d0d" />
      </g>
      <g transform="rotate(-12 390 720)">
        <line x1="390" y1="720" x2="390" y2="830" stroke="#0d0d0d" strokeWidth="9" />
        <rect x="330" y="680" width="120" height="48" fill="#e9e3e9" stroke="#0d0d0d" strokeWidth="5" />
        <text x="390" y="711" textAnchor="middle" fontFamily="Space Mono, monospace" fontWeight="700" fontSize="15" fill="#0d0d0d">KEEP OUT</text>
      </g>
    </g>
  </svg>;
}
