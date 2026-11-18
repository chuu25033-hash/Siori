import { ASPECT, HORIZON_Y, VANISHING_POINT, VIEW_BOX, VIEW_H, VIEW_W, hash01 } from "@/components/canvas/midground/geometry";
import { UtilityPoles } from "@/components/canvas/midground/UtilityPoles";

const VP = VANISHING_POINT;
/** 横方向のあぜ（奥ほど間隔が詰まる） */
const CROSS_LEVEES = [574, 594, 624, 668, 732, 830];
/** 消失点へ収束する縦方向のあぜ：画面下端（y=900）での x */
const RADIAL_LEVEES = [-1100, -350, 420, 1180, 1950, 2700];
/** 水面のきらめき：x, y, 長さ */
const GLINTS = [
  [300, 568, 80], [980, 571, 120], [560, 584, 60], [1260, 582, 90],
  [700, 603, 140], [160, 610, 70], [1100, 640, 110], [420, 652, 90],
] as const;

/** 消失点からの距離に比例した太さ（遠いほど細い） */
const depthWidth = (y: number, ratio: number) => (y - VP.y) * ratio;
const xAt = (bottomX: number, y: number) => VP.x + (bottomX - VP.x) * ((y - VP.y) / (VIEW_H - VP.y));

function radialLevee(bottomX: number) {
  const top = HORIZON_Y;
  const wt = depthWidth(top, 0.03);
  const wb = depthWidth(VIEW_H, 0.03);
  const xt = xAt(bottomX, top);
  return `M${xt - wt} ${top} L${xt + wt} ${top} L${bottomX + wb} ${VIEW_H} L${bottomX - wb} ${VIEW_H} Z`;
}

/** 庭の生け垣：手前なので濃く、くっきりした丸い茂み */
function hedgePath() {
  let d = `M0 ${VIEW_H} L0 770`;
  let x = 0;
  let i = 0;
  while (x < VIEW_W) {
    const w = 70 + hash01(i + 41) * 90;
    const h = 26 + hash01(i * 2.3 + 5) * 34;
    const nx = Math.min(x + w, VIEW_W);
    const base = 770 - hash01(i * 5.7) * 14;
    // Math.sin 由来の値はサーバーとブラウザで末尾の桁が揃わないため、丸めてハイドレーション不一致を防ぐ
    const f = (v: number) => v.toFixed(1);
    d += ` C${f(x + w * 0.1)} ${f(base - h)} ${f(nx - w * 0.1)} ${f(base - h)} ${f(nx)} ${f(base)}`;
    x = nx;
    i++;
  }
  return `${d} L${VIEW_W} ${VIEW_H} Z`;
}
const HEDGE = hedgePath();

/** 近景：水を張った田んぼ・あぜ道・電柱・庭の生け垣。動く要素は持たない */
export function NearLandscape() {
  return (
    <svg className="absolute inset-0 size-full" viewBox={VIEW_BOX} preserveAspectRatio={ASPECT}>
      <defs>
        <linearGradient id="sc-paddy" x1="0" y1="0" x2="0" y2="1">
          <stop className="sc-stop-reflect" offset="0" />
          <stop className="sc-stop-water" offset="0.28" />
          <stop className="sc-stop-deep" offset="0.85" />
        </linearGradient>
        <pattern id="sc-rice" width={16} height={9} patternUnits="userSpaceOnUse">
          <path className="sc-rice" strokeWidth={1.1} strokeLinecap="round" d="M3 9 L2 4 M3 9 L4.5 3.5 M11 9 L10.5 4.5 M11 9 L12.5 4" />
        </pattern>
      </defs>

      {/* 水を張った田んぼ：空の色が映り込む */}
      <rect className="sc-shape sc-w-midori" x={0} y={HORIZON_Y} width={VIEW_W} height={VIEW_H - HORIZON_Y} fill="url(#sc-paddy)" />
      <rect className="sc-rice-field" x={0} y={640} width={VIEW_W} height={VIEW_H - 640} fill="url(#sc-rice)" />
      <g strokeLinecap="round">
        {GLINTS.map(([x, y, len]) => (
          <path key={`${x}-${y}`} className="sc-glint" strokeWidth={depthWidth(y, 0.025)} d={`M${x} ${y} L${x + len} ${y}`} />
        ))}
      </g>

      {/* あぜ：横方向（光の当たる縁を細く残す）と、消失点へ収束する縦方向 */}
      {CROSS_LEVEES.map((y) => {
        const t = depthWidth(y, 0.06);
        return (
          <g key={y}>
            <rect className="sc-levee sc-shape sc-w-midori" x={0} y={y} width={VIEW_W} height={t} />
            <path className="sc-levee-edge" strokeWidth={Math.max(0.6, t * 0.18)} d={`M0 ${y} L${VIEW_W} ${y}`} />
          </g>
        );
      })}
      {RADIAL_LEVEES.map((x) => (
        <path key={x} className="sc-levee sc-shape sc-w-midori" d={radialLevee(x)} />
      ))}
      {/* 奥へ続く土のあぜ道 */}
      <path className="sc-path sc-shape sc-w-midori" d="M842 560 L851 560 C900 700 1000 800 1150 900 L1010 900 C900 792 858 690 842 560 Z" />

      <UtilityPoles />
      <path className="sc-hedge sc-shape sc-w-midori" d={HEDGE} />

      {/* ワイヤーフレーム時だけ見える、地面の設計線 */}
      <g className="sc-wire-grid">
        {Array.from({ length: 17 }, (_, i) => (
          <line key={`r${i}`} x1={800} y1={HORIZON_Y} x2={-800 + i * 200} y2={VIEW_H} />
        ))}
        {[566, 580, 604, 640, 692, 764, 860].map((y) => (
          <line key={`h${y}`} x1={0} y1={y} x2={VIEW_W} y2={y} />
        ))}
      </g>
    </svg>
  );
}
