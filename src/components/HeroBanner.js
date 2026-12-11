
/* ------------------------------------------------------------------ */
/*  Hero banner: original monochrome doodle drawn in SVG — a browser  */
/*  window, an OS window, geometric shapes and a sitting cat. No      */
/*  screenshot, no borrowed artwork. Colours come from theme vars so  */
/*  it flips with dark mode.                                          */
/* ------------------------------------------------------------------ */
export default function HeroBanner() {
  return (
    <svg
      viewBox="0 0 780 340"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Ilustrasi doodle hitam-putih — jendela browser, jendela sistem operasi, dan kucing"
      className="block h-full w-full"
    >
      <defs>
        <pattern id="banner-dots" width="26" height="26" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="2" className="fill-faint" opacity="0.35" />
        </pattern>
      </defs>

      {/* backdrop */}
      <rect width="780" height="340" className="fill-surface2" />
      <rect width="780" height="340" fill="url(#banner-dots)" />
      <path d="M-40 300 L300 -40 M60 360 L430 -40 M560 380 L860 40" className="stroke-line" strokeWidth="1.5" />
      <circle cx="668" cy="66" r="86" fill="none" className="stroke-line" strokeWidth="2" />
      <circle cx="668" cy="66" r="58" fill="none" className="stroke-line" strokeWidth="1.5" strokeDasharray="3 7" />
      <circle cx="96" cy="52" r="30" fill="none" className="stroke-faint" strokeWidth="2" opacity="0.6" />

      {/* sparkles + plus signs */}
      <path d="M716 196 l4.5 12 12 4.5 -12 4.5 -4.5 12 -4.5 -12 -12 -4.5 12 -4.5 Z" className="fill-ink" />
      <path d="M150 96 l3.5 9 9 3.5 -9 3.5 -3.5 9 -3.5 -9 -9 -3.5 9 -3.5 Z" className="fill-muted" />
      <path d="M616 262 h22 M627 251 v22" className="stroke-muted" strokeWidth="3" strokeLinecap="round" />
      <path d="M64 196 h18 M73 187 v18" className="stroke-faint" strokeWidth="3" strokeLinecap="round" />

      {/* back OS window */}
      <g transform="rotate(3 560 150)">
        <rect x="452" y="52" width="216" height="168" rx="14" className="fill-surface stroke-faint" strokeWidth="2" />
        <path d="M452 86 H668" className="stroke-line" strokeWidth="2" />
        <circle cx="472" cy="69" r="5" className="fill-ink" />
        <circle cx="490" cy="69" r="5" className="fill-muted" />
        <circle cx="508" cy="69" r="5" className="fill-faint" />
        {/* little landscape doodle */}
        <circle cx="616" cy="118" r="13" fill="none" className="stroke-muted" strokeWidth="2.5" />
        <path d="M478 196 L532 140 L566 172 L596 146 L644 196 Z" fill="none" className="stroke-ink" strokeWidth="2.5" strokeLinejoin="round" />
        {/* dock dots */}
        <circle cx="522" cy="238" r="7" className="fill-ink" />
        <circle cx="548" cy="238" r="7" className="fill-muted" />
        <circle cx="574" cy="238" r="7" className="fill-faint" />
        <circle cx="600" cy="238" r="7" className="fill-line" />
      </g>

      {/* front browser window */}
      <g transform="rotate(-2 320 190)">
        <rect x="168" y="78" width="320" height="222" rx="16" className="fill-surface stroke-ink" strokeWidth="2.5" />
        <path d="M168 118 H488" className="stroke-line" strokeWidth="2" />
        <circle cx="192" cy="98" r="6" className="fill-ink" />
        <circle cx="214" cy="98" r="6" className="fill-muted" />
        <circle cx="236" cy="98" r="6" className="fill-faint" />
        <rect x="268" y="88" width="168" height="20" rx="10" className="fill-surface2 stroke-line" strokeWidth="1.5" />
        {/* code lines */}
        <rect x="196" y="142" width="92" height="11" rx="5.5" className="fill-ink" />
        <rect x="300" y="142" width="58" height="11" rx="5.5" className="fill-faint" />
        <rect x="220" y="168" width="132" height="11" rx="5.5" className="fill-muted" />
        <rect x="364" y="168" width="44" height="11" rx="5.5" className="fill-line" />
        <rect x="220" y="194" width="76" height="11" rx="5.5" className="fill-faint" />
        <rect x="308" y="194" width="104" height="11" rx="5.5" className="fill-muted" />
        <rect x="196" y="220" width="54" height="11" rx="5.5" className="fill-ink" />
        {/* button pill + cursor */}
        <rect x="196" y="248" width="104" height="30" rx="15" className="fill-ink" />
        <rect x="216" y="259" width="64" height="8" rx="4" className="fill-canvas" />
        <path d="M424 236 L424 272 L436 262 L444 280 L452 276 L444 259 L460 259 Z" className="fill-surface stroke-ink" strokeWidth="2.5" strokeLinejoin="round" />
      </g>

      {/* sitting cat doodle, bottom right */}
      <g className="stroke-ink" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M648 316 C616 316 600 296 608 276 C613 263 628 258 640 266" fill="none" />
        <ellipse cx="676" cy="284" rx="34" ry="34" className="fill-surface" />
        <circle cx="676" cy="232" r="27" className="fill-surface" />
        <path d="M656 214 L650 190 L672 204 Z" className="fill-surface" />
        <path d="M696 214 L702 190 L680 204 Z" className="fill-surface" />
        <path d="M662 232 Q667 227 672 232 M680 232 Q685 227 690 232" fill="none" />
        <path d="M673 241 H679 L676 245 Z" className="fill-muted" stroke="none" />
        <path d="M676 245 Q676 250 670 249 M676 245 Q676 250 682 249" fill="none" strokeWidth="2.5" />
        <path d="M640 240 L652 242 M641 250 L652 247 M712 240 L700 242 M711 250 L700 247" fill="none" strokeWidth="2" />
        <path d="M660 312 v-16 M692 312 v-16" fill="none" />
      </g>

      {/* squiggle */}
      <path
        d="M96 300 q14 -14 28 0 q14 14 28 0 q14 -14 28 0"
        fill="none"
        className="stroke-muted"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
