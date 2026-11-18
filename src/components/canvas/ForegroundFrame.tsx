import { GardenGrass } from "@/components/canvas/GardenGrass";
import { TeaSet } from "@/components/canvas/TeaSet";
import { WindChime } from "@/components/canvas/WindChime";

type ForegroundFrameProps = {
  isResting: boolean;
};

/** 障子の組子（横桟）の高さ。単位は画面に対する % */
const KUMIKO_ROWS = [18, 27, 36, 45, 54, 63, 72];
const FLOOR_TOP = 83;
const SHOJI_TOP = 9;
const SHOJI_PANELS = [
  { x: 3.2, w: 5.6 },
  { x: 91.2, w: 5.6 },
];

function kumikoPath(x: number, w: number) {
  return [
    `M${x} ${SHOJI_TOP} L${x} ${FLOOR_TOP}`,
    `M${x + w / 2} ${SHOJI_TOP} L${x + w / 2} ${FLOOR_TOP}`,
    `M${x + w} ${SHOJI_TOP} L${x + w} ${FLOOR_TOP}`,
    ...KUMIKO_ROWS.map((y) => `M${x} ${y} L${x + w} ${y}`),
  ].join(" ");
}

/**
 * 室内から開け放った障子と縁側越しに外を見る構図（CLAUDE.md §4.3.2 第3層）。
 * 柱・軒・板の間は画面の縁に貼り付けたいので、縦横比を固定しない SVG で描く。
 */
export function ForegroundFrame({ isResting }: ForegroundFrameProps) {
  return (
    <>
      <GardenGrass className="bottom-[16.6%] left-[9.5%]" />
      <GardenGrass className="right-[9.5%] bottom-[16.6%] -scale-x-100" />

      <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        {/* 軒裏と鴨居 */}
        <rect className="sc-wood-dark sc-shape sc-w-kin" x={0} y={0} width={100} height={7.2} />
        <path
          className="sc-grain sc-shape"
          vectorEffect="non-scaling-stroke"
          strokeWidth={1}
          d={Array.from({ length: 24 }, (_, i) => `M${i * 4.4 + 2} 0 L${i * 4.4 + 2} 7`).join(" ")}
        />
        <rect className="sc-wood sc-shape sc-w-kin" x={0} y={7.2} width={100} height={1.8} />

        {/* 開け放った障子（柱の脇に寄せてある） */}
        {SHOJI_PANELS.map((panel) => (
          <g key={panel.x}>
            <rect
              className="sc-shoji sc-shape"
              x={panel.x}
              y={SHOJI_TOP}
              width={panel.w}
              height={FLOOR_TOP - SHOJI_TOP}
            />
            <path
              className="sc-kumiko sc-shape sc-w-kin"
              vectorEffect="non-scaling-stroke"
              strokeWidth={1.2}
              d={kumikoPath(panel.x, panel.w)}
            />
          </g>
        ))}

        {/* 柱 */}
        <rect className="sc-wood sc-shape sc-w-kin" x={0} y={0} width={3.2} height={100} />
        <rect className="sc-wood sc-shape sc-w-kin" x={96.8} y={0} width={3.2} height={100} />
        <path
          className="sc-grain sc-shape"
          vectorEffect="non-scaling-stroke"
          strokeWidth={1}
          d="M1 0 C1.3 30 0.8 60 1.2 100 M2.2 0 C2 40 2.5 70 2.2 100 M97.8 0 C98.1 35 97.6 65 98 100 M99 0 C98.8 30 99.3 70 99 100"
        />

        {/* 縁側の板の間 */}
        <rect className="sc-wood sc-shape sc-w-kin" x={0} y={FLOOR_TOP} width={100} height={100 - FLOOR_TOP} />
        <rect className="sc-wood-dark sc-shape sc-w-kin" x={0} y={FLOOR_TOP} width={100} height={1.4} />
        <path
          className="sc-grain sc-shape"
          vectorEffect="non-scaling-stroke"
          strokeWidth={1}
          d="M0 87.5 L100 87.5 M0 91.8 L100 91.8 M0 96 L100 96 M22 84.4 L22 87.5 M61 87.5 L61 91.8 M38 91.8 L38 96 M80 96 L80 100"
        />
      </svg>

      <WindChime />
      <TeaSet visible={isResting} />
    </>
  );
}
