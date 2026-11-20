/**
 * 玄関の雪の上に置かれた、ひとつのランタン（CLAUDE.md §3.1）。
 * 光の元を見せることで、下部の暖かい光が「灯」だと分かるようにする。
 * 明るさの変化はすべて entrance.css が [data-lantern] を見て transform / opacity で行う。
 */
export function EntranceLantern() {
  return (
    <div className="entrance-lantern absolute">
      <div className="entrance-lantern-halo absolute" />
      <div className="entrance-lantern-flicker absolute" />
      <svg className="relative block size-full overflow-visible" viewBox="0 0 60 110">
        <defs>
          <radialGradient id="el-glass" cx="0.5" cy="0.55" r="0.65">
            <stop offset="0" style={{ stopColor: "var(--lantern-core)", stopOpacity: 0.95 }} />
            <stop offset="0.4" style={{ stopColor: "var(--lantern)", stopOpacity: 0.5 }} />
            <stop offset="1" style={{ stopColor: "var(--lantern-deep)", stopOpacity: 0.25 }} />
          </radialGradient>
          <radialGradient id="el-flame" cx="0.5" cy="0.72" r="0.6">
            <stop offset="0" style={{ stopColor: "var(--lantern-white)" }} />
            <stop offset="0.45" style={{ stopColor: "var(--lantern-core)" }} />
            <stop offset="1" style={{ stopColor: "var(--lantern-deep)", stopOpacity: 0 }} />
          </radialGradient>
        </defs>
        {/* 吊り輪・笠 */}
        <path className="entrance-lantern-metal-stroke" d="M24 12 C24 3 36 3 36 12" fill="none" strokeWidth={2} strokeLinecap="round" />
        <path className="entrance-lantern-metal" d="M30 10 C24 14 17 19 11 26 L49 26 C43 19 36 14 30 10 Z" />
        <rect className="entrance-lantern-metal" x={10} y={25.5} width={40} height={3} rx={1} />
        {/* 火屋と蝋燭、炎 */}
        <rect x={14} y={28} width={32} height={58} rx={1.5} fill="url(#el-glass)" />
        <rect className="entrance-lantern-wax" x={25.5} y={64} width={9} height={21} rx={1.2} />
        <g className="entrance-lantern-flame">
          <g className="entrance-lantern-sway">
            <path d="M30 40 C35.5 48 35.8 56 30 61.5 C24.2 56 24.5 48 30 40 Z" fill="url(#el-flame)" />
            <path className="entrance-lantern-flame-core" d="M30 50 C32.2 54 32.2 58 30 60.5 C27.8 58 27.8 54 30 50 Z" />
          </g>
        </g>
        {/* 枠と台座 */}
        <rect className="entrance-lantern-metal" x={12.5} y={27} width={3} height={60} />
        <rect className="entrance-lantern-metal" x={44.5} y={27} width={3} height={60} />
        <path className="entrance-lantern-metal" d="M9 86 L51 86 L48 93 L12 93 Z" />
        <rect className="entrance-lantern-rim" x={9} y={85.5} width={42} height={1.6} />
      </svg>
    </div>
  );
}
