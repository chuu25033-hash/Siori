/** 板の継ぎ目の位置（%）。手前（下）ほど間隔が広がる遠近 */
const SEAMS = [9, 19, 32, 50, 74];
/** 板の端の継ぎ目（短い縦線）：x, 上端 y, 下端 y */
const JOINTS = [
  [23, 9, 19], [68, 9, 19], [41, 19, 32], [86, 19, 32], [14, 32, 50], [57, 32, 50], [33, 50, 74], [79, 50, 74], [62, 74, 100],
] as const;

/**
 * 縁側の板の間。外の空と庭の光が床に映り込み、奥（外側）が明るく、
 * 手前（室内側）に向かって深い暗がりへ落ちる。
 */
export function EngawaFloor() {
  return (
    <svg className="sc-floor absolute inset-x-0 bottom-0 w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id="sc-floor-grad" x1="0" y1="0" x2="0" y2="1">
          <stop className="sc-floor-stop-reflect" offset="0" />
          <stop className="sc-floor-stop-mid" offset="0.2" />
          <stop className="sc-floor-stop-dark" offset="0.58" />
          <stop className="sc-floor-stop-deep" offset="1" />
        </linearGradient>
        <filter id="sc-floor-glare-blur" x="-20%" y="-200%" width="140%" height="500%">
          <feGaussianBlur stdDeviation={1.6} />
        </filter>
      </defs>
      <rect className="sc-shape sc-w-kin" x={0} y={0} width={100} height={100} fill="url(#sc-floor-grad)" />
      {/* 床面に映り込んだ外の光 */}
      <ellipse className="sc-floor-glare" cx={50} cy={7} rx={40} ry={4} filter="url(#sc-floor-glare-blur)" />
      {/* 縁側の先端（縁框）：暗い木口と、外光の当たる縁 */}
      <rect className="sc-wood-dark sc-shape sc-w-kin" x={0} y={0} width={100} height={2.2} />
      <path className="sc-floor-sheen" vectorEffect="non-scaling-stroke" strokeWidth={1} d="M0 2.4 L100 2.4" />
      {SEAMS.map((y, i) => (
        <g key={y}>
          <path className="sc-floor-seam sc-shape sc-w-kin" vectorEffect="non-scaling-stroke" strokeWidth={1.2} d={`M0 ${y} L100 ${y}`} />
          {/* 継ぎ目のすぐ手前の面に乗る反射。奥ほど強い */}
          <path
            className="sc-floor-sheen"
            vectorEffect="non-scaling-stroke"
            strokeWidth={1}
            style={{ opacity: 0.9 - i * 0.18 }}
            d={`M0 ${y + 0.9} L100 ${y + 0.9}`}
          />
        </g>
      ))}
      <path
        className="sc-floor-seam sc-shape"
        vectorEffect="non-scaling-stroke"
        strokeWidth={1}
        d={JOINTS.map(([x, y1, y2]) => `M${x} ${y1} L${x} ${y2}`).join(" ")}
      />
    </svg>
  );
}
