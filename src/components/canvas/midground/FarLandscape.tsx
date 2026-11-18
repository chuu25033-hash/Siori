import { DataCenterRuins } from "@/components/canvas/DataCenterRuins";
import { ASPECT, RAIL_Y, VIEW_BOX, VIEW_W, bumpyRidge } from "@/components/canvas/midground/geometry";
import { RUINS_MIN_CHAPTER } from "@/data/scenery";
import type { ChapterId } from "@/types";

type FarLandscapeProps = {
  chapter: ChapterId;
};

const TREELINE_LEFT = bumpyRidge(0, 600, 534, 620, 22, 34, 11);
const TREELINE_RIGHT = bumpyRidge(1140, 1600, 540, 620, 26, 38, 29);

/** 集落の家：切妻屋根に軒の出を付けた輪郭（x, 軒の高さ, 幅, 屋根の高さ） */
const HOUSES = [
  { x: 1188, eaveY: 516, w: 44, roof: 15 },
  { x: 1246, eaveY: 510, w: 58, roof: 19 },
  { x: 1316, eaveY: 518, w: 46, roof: 14 },
  { x: 1376, eaveY: 512, w: 52, roof: 17 },
  { x: 1440, eaveY: 520, w: 40, roof: 13 },
] as const;

function housePath({ x, eaveY, w, roof }: (typeof HOUSES)[number]) {
  const overhang = w * 0.12;
  const ridgeX = x + w / 2;
  return [
    `M${x - overhang} ${eaveY}`,
    `L${ridgeX - w * 0.08} ${eaveY - roof}`,
    `L${ridgeX + w * 0.08} ${eaveY - roof}`,
    `L${x + w + overhang} ${eaveY}`,
    `L${x + w} ${eaveY}`,
    `L${x + w} 540 L${x} 540 L${x} ${eaveY} Z`,
  ].join(" ");
}

/**
 * 静止した遠景（第2層の奥）。動く要素を一切含まないので、被写界深度のぼかしは一度だけ計算される
 * （CLAUDE.md §4.3.4 パフォーマンス最適化ルール 4）。
 */
export function FarLandscape({ chapter }: FarLandscapeProps) {
  return (
    <svg className="absolute inset-0 size-full" viewBox={VIEW_BOX} preserveAspectRatio={ASPECT}>
      <defs>
        <filter id="sc-blur-far" x="-5%" y="-30%" width="110%" height="160%">
          <feGaussianBlur stdDeviation={2.2} />
        </filter>
        <filter id="sc-blur-mid" x="-5%" y="-30%" width="110%" height="160%">
          <feGaussianBlur stdDeviation={1.2} />
        </filter>
        <filter id="sc-blur-near" x="-5%" y="-30%" width="110%" height="160%">
          <feGaussianBlur stdDeviation={0.6} />
        </filter>
        <linearGradient id="sc-fog-gradient" className="sc-fog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopOpacity={0} />
          <stop offset="0.55" stopOpacity={0.6} />
          <stop offset="1" stopOpacity={0.15} />
        </linearGradient>
      </defs>

      <g className="sc-far" filter="url(#sc-blur-far)">
        {chapter >= RUINS_MIN_CHAPTER && <DataCenterRuins />}
        <path
          className="sc-ridge-far sc-shape"
          d="M0 430 C120 400 220 362 340 380 S560 420 680 372 S880 296 1040 348 S1280 412 1400 380 S1540 350 1600 368 L1600 600 L0 600 Z"
        />
      </g>
      <path
        className="sc-ridge-mid sc-shape"
        filter="url(#sc-blur-mid)"
        d="M0 482 C150 444 262 452 380 472 S618 502 760 462 S982 430 1120 466 S1380 504 1600 456 L1600 620 L0 620 Z"
      />

      {/* 霧：第3章までは遠景を覆い、第4章で晴れる */}
      <rect className="sc-fog" x={0} y={300} width={VIEW_W} height={270} fill="url(#sc-fog-gradient)" />

      <g filter="url(#sc-blur-near)">
        <g className="sc-village sc-shape">
          {HOUSES.map((h) => (
            <path key={h.x} d={housePath(h)} />
          ))}
        </g>
        <path className="sc-treeline sc-shape sc-w-midori" d={TREELINE_LEFT} />
        <path className="sc-treeline sc-shape sc-w-midori" d={TREELINE_RIGHT} />
      </g>

      {/* 駅のホームと線路 */}
      <g className="sc-station sc-shape">
        <path d="M376 548 L532 548 L528 541 L380 541 Z" />
        <path d="M388 523 L520 523 L514 518 L394 518 Z" />
        <rect x={400} y={523} width={2.4} height={18} />
        <rect x={505} y={523} width={2.4} height={18} />
        <rect x={452} y={526} width={10} height={6} rx={1} />
      </g>
      <path className="sc-rail sc-shape" strokeWidth={1.6} d={`M0 ${RAIL_Y} L${VIEW_W} ${RAIL_Y} M0 ${RAIL_Y + 3} L${VIEW_W} ${RAIL_Y + 3}`} />
    </svg>
  );
}
