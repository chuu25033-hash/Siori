/**
 * 窓台のランタン。主役は線画ではなく光：琥珀色の炎の揺らぎと、
 * 窓枠・窓台・ガラス・雪面にまで広がるハレーション（静止した radial-gradient を screen で重ねる）。
 * 揺らぐのは炎と小さな光の芯だけで、ハレーションそのものは動かさない（CLAUDE.md §5.2）。
 */
export function Lantern() {
  return (
    <>
      {/* 窓台・窓枠・雪面へ広がる光（静止） */}
      <div className="sc-lantern-spill absolute inset-0" />
      <div className="sc-lantern-anchor absolute">
        <div className="sc-lantern-halo absolute" />
        <div className="sc-lantern-shadow absolute" />
        <svg className="relative block size-full overflow-visible" viewBox="0 0 60 110">
          <defs>
            <radialGradient id="lt-glass" cx="0.5" cy="0.55" r="0.65">
              <stop offset="0" style={{ stopColor: "var(--flame-core)", stopOpacity: 0.95 }} />
              <stop offset="0.35" style={{ stopColor: "var(--flame)", stopOpacity: 0.55 }} />
              <stop offset="1" style={{ stopColor: "var(--amber-deep)", stopOpacity: 0.28 }} />
            </radialGradient>
            <linearGradient id="lt-metal" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" style={{ stopColor: "var(--lantern-metal)" }} />
              <stop offset="0.7" style={{ stopColor: "var(--lantern-metal)" }} />
              <stop offset="1" style={{ stopColor: "var(--amber-deep)" }} />
            </linearGradient>
            <linearGradient id="lt-cap" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--lantern-metal)" }} />
              <stop offset="0.8" style={{ stopColor: "var(--lantern-metal)" }} />
              <stop offset="1" style={{ stopColor: "var(--amber)" }} />
            </linearGradient>
            <linearGradient id="lt-wax" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--flame-core)" }} />
              <stop offset="0.5" style={{ stopColor: "var(--wax)" }} />
              <stop offset="1" style={{ stopColor: "var(--amber-deep)" }} />
            </linearGradient>
            <radialGradient id="lt-flame" cx="0.5" cy="0.72" r="0.6">
              <stop offset="0" style={{ stopColor: "var(--flame-core)" }} />
              <stop offset="0.45" style={{ stopColor: "var(--flame)" }} />
              <stop offset="1" style={{ stopColor: "var(--amber-deep)", stopOpacity: 0 }} />
            </radialGradient>
          </defs>

          {/* 吊り輪 */}
          <path
            d="M24 12 C24 3 36 3 36 12"
            fill="none"
            stroke="url(#lt-metal)"
            strokeWidth={2}
            strokeLinecap="round"
          />
          {/* 笠：なだらかな円錐に、炎側の縁へ琥珀の照り返し */}
          <path d="M30 10 C24 14 17 19 11 26 L49 26 C43 19 36 14 30 10 Z" fill="url(#lt-cap)" />
          <rect x={10} y={25.5} width={40} height={3} rx={1} fill="url(#lt-cap)" />

          {/* 火屋（ガラス）：内側から光が満ちる */}
          <rect x={14} y={28} width={32} height={58} rx={1.5} fill="url(#lt-glass)" />

          {/* 蝋燭と炎 */}
          <rect x={25.5} y={64} width={9} height={21} rx={1.2} fill="url(#lt-wax)" />
          <ellipse cx={30} cy={64.2} rx={4.5} ry={1.2} className="sc-lantern-wax-top" />
          <g className="sc-flame">
            <path d="M30 40 C35.5 48 35.8 56 30 61.5 C24.2 56 24.5 48 30 40 Z" fill="url(#lt-flame)" />
            <path d="M30 50 C32.2 54 32.2 58 30 60.5 C27.8 58 27.8 54 30 50 Z" className="sc-flame-core" />
          </g>

          {/* 枠：四隅の柱。内側（炎の側）の縁だけ琥珀に光る */}
          <rect x={12.5} y={27} width={3} height={60} fill="url(#lt-metal)" />
          <rect x={44.5} y={27} width={3} height={60} fill="url(#lt-metal)" transform="matrix(-1 0 0 1 92 0)" />
          <rect x={28.6} y={27} width={1.4} height={60} className="sc-lantern-bar" />

          {/* 台座 */}
          <path d="M9 86 L51 86 L48 93 L12 93 Z" fill="url(#lt-cap)" />
          <rect x={9} y={85.5} width={42} height={1.6} className="sc-lantern-rim" />
        </svg>
        {/* 揺らぐのはこの小さな光の芯だけ */}
        <div className="sc-lantern-flicker absolute" />
      </div>
    </>
  );
}
