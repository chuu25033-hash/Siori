import { GardenGrass } from "@/components/canvas/GardenGrass";
import { TeaSet } from "@/components/canvas/TeaSet";
import { WindChime } from "@/components/canvas/WindChime";

type ForegroundFrameProps = {
  isResting: boolean;
};

/** 障子の組子（横桟）の位置。障子の高さに対する % */
const KUMIKO_ROWS = [12, 24, 36, 48, 60, 72, 84];

/**
 * 室内から開け放った障子と縁側越しに外を見る構図（CLAUDE.md §4.3.2 第3層）。
 * 軒・柱・板の間の寸法は scenery.css の --eave-h / --pillar-w / --shoji-w / --floor-h で決める。
 * 軒にはヘッダー、板の間にはフッターが載るので、どちらも最小の高さを保証している。
 */
export function ForegroundFrame({ isResting }: ForegroundFrameProps) {
  return (
    <>
      <GardenGrass className="sc-grass-left" />
      <GardenGrass className="sc-grass-right -scale-x-100" />

      {/* 開け放った障子（柱の脇に寄せてある） */}
      {(["left", "right"] as const).map((side) => (
        <svg key={side} className={`sc-shoji-panel sc-shoji-${side} absolute`} viewBox="0 0 10 100" preserveAspectRatio="none">
          <rect className="sc-shoji sc-shape" x={0} y={0} width={10} height={100} />
          <path
            className="sc-kumiko sc-shape sc-w-kin"
            vectorEffect="non-scaling-stroke"
            strokeWidth={1.2}
            d={["M0 0 L0 100", "M5 0 L5 100", "M10 0 L10 100", ...KUMIKO_ROWS.map((y) => `M0 ${y} L10 ${y}`)].join(" ")}
          />
        </svg>
      ))}

      {/* 柱 */}
      {(["left", "right"] as const).map((side) => (
        <svg key={side} className={`sc-pillar sc-pillar-${side} absolute`} viewBox="0 0 10 100" preserveAspectRatio="none">
          <rect className="sc-wood sc-shape sc-w-kin" x={0} y={0} width={10} height={100} />
          <path
            className="sc-grain sc-shape"
            vectorEffect="non-scaling-stroke"
            strokeWidth={1}
            d="M3 0 C4 30 2.5 60 3.6 100 M6.8 0 C6.2 40 7.6 70 6.8 100"
          />
        </svg>
      ))}

      {/* 軒裏と鴨居 */}
      <svg className="sc-eave absolute inset-x-0 top-0 w-full" viewBox="0 0 100 10" preserveAspectRatio="none">
        <rect className="sc-wood-dark sc-shape sc-w-kin" x={0} y={0} width={100} height={8} />
        <path
          className="sc-grain sc-shape"
          vectorEffect="non-scaling-stroke"
          strokeWidth={1}
          d={Array.from({ length: 24 }, (_, i) => `M${i * 4.4 + 2} 0 L${i * 4.4 + 2} 7.8`).join(" ")}
        />
        <rect className="sc-wood sc-shape sc-w-kin" x={0} y={8} width={100} height={2} />
      </svg>

      {/* 縁側の板の間 */}
      <svg className="sc-floor absolute inset-x-0 bottom-0 w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <rect className="sc-wood sc-shape sc-w-kin" x={0} y={0} width={100} height={100} />
        <rect className="sc-wood-dark sc-shape sc-w-kin" x={0} y={0} width={100} height={8} />
        <path
          className="sc-grain sc-shape"
          vectorEffect="non-scaling-stroke"
          strokeWidth={1}
          d="M0 30 L100 30 M0 55 L100 55 M0 80 L100 80 M22 8 L22 30 M61 30 L61 55 M38 55 L38 80 M80 80 L80 100"
        />
      </svg>

      <WindChime />
      <TeaSet visible={isResting} />
    </>
  );
}
