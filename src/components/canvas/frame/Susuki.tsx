import { hash01 } from "@/components/canvas/midground/geometry";
import { cn } from "@/lib/cn";

type SusukiProps = {
  className?: string;
};

type Leaf = { base: number; cx: number; cy: number; tx: number; ty: number; w: number };
type Plume = { base: number; cx: number; cy: number; tx: number; ty: number; duration: number; delay: number };

const GROUND_Y = 260;

/** 根元から弧を描いて先細る葉（両縁を二次曲線で結んだ細長い形） */
const LEAVES: readonly Leaf[] = [
  { base: 70, cx: 40, cy: 120, tx: -10, ty: 70, w: 4 },
  { base: 78, cx: 60, cy: 90, tx: 20, ty: 10, w: 4.5 },
  { base: 86, cx: 100, cy: 110, tx: 150, ty: 40, w: 4 },
  { base: 92, cx: 120, cy: 160, tx: 200, ty: 120, w: 3.5 },
  { base: 74, cx: 30, cy: 180, tx: -30, ty: 170, w: 3.5 },
  { base: 98, cx: 140, cy: 190, tx: 215, ty: 200, w: 3 },
  { base: 82, cx: 90, cy: 140, tx: 110, ty: 60, w: 3.5 },
  { base: 66, cx: 50, cy: 200, tx: 0, ty: 214, w: 3 },
];

/** 穂を付けた茎。穂は逆光を受けて淡く光る */
const PLUMES: readonly Plume[] = [
  { base: 80, cx: 70, cy: 120, tx: 52, ty: 18, duration: 6.4, delay: 0 },
  { base: 88, cx: 108, cy: 120, tx: 128, ty: 34, duration: 7.6, delay: -2.4 },
  { base: 76, cx: 52, cy: 150, tx: 18, ty: 58, duration: 5.8, delay: -1.1 },
];

const PLUME_STRANDS = 22;

function leafPath({ base, cx, cy, tx, ty, w }: Leaf) {
  return `M${base - w} ${GROUND_Y} Q${cx - w * 0.6} ${cy} ${tx} ${ty} Q${cx + w * 0.6} ${cy} ${base + w} ${GROUND_Y} Z`;
}

/** 二次ベジェ上の点 */
function pointOn(p: Plume, t: number) {
  const x = (1 - t) ** 2 * p.base + 2 * (1 - t) * t * p.cx + t ** 2 * p.tx;
  const y = (1 - t) ** 2 * GROUND_Y + 2 * (1 - t) * t * p.cy + t ** 2 * p.ty;
  return { x, y };
}

/**
 * 穂：茎の先端 3 割ほどから、細い小穂を片側へなびかせて垂らす。
 * 長さ・向き・しなりを不揃いにして、梯子状（魚の骨）に見えないようにする。
 */
function plumeStrands(p: Plume) {
  // 穂は風下（茎が傾いている側）へ流れる
  const lean = Math.sign(p.tx - p.base) || 1;
  return Array.from({ length: PLUME_STRANDS }, (_, i) => {
    const r = hash01(p.tx * 13 + i);
    const t = 0.68 + (i / PLUME_STRANDS) * 0.32 + (r - 0.5) * 0.03;
    const { x, y } = pointOn(p, Math.min(t, 1));
    const side = r > 0.3 ? lean : -lean;
    const len = (10 + (1 - t) * 46) * (0.7 + hash01(i * 7.3 + p.base) * 0.6);
    const droop = 0.6 + hash01(i * 3.1 + p.tx) * 0.5;
    return `M${x.toFixed(1)} ${y.toFixed(1)} q${(side * len * 0.55).toFixed(1)} ${(-len * 0.15).toFixed(1)} ${(side * len * 0.8).toFixed(1)} ${(len * droop).toFixed(1)}`;
  }).join(" ");
}

/** 縁側の先の庭に生えるススキ。手前の被写体なので、ぼかさず濃くくっきり描く */
export function Susuki({ className }: SusukiProps) {
  return (
    <svg className={cn("absolute h-auto w-[clamp(140px,17vw,280px)]", className)} viewBox="0 0 220 260" overflow="visible">
      <g className="sc-grass-blade" style={{ animationDuration: "8.2s" }}>
        {LEAVES.map((leaf) => (
          <path key={`${leaf.tx}-${leaf.ty}`} className="sc-grass sc-shape sc-w-midori" d={leafPath(leaf)} />
        ))}
      </g>
      {PLUMES.map((p) => (
        <g
          key={p.tx}
          className="sc-grass-blade"
          style={{ animationDuration: `${p.duration}s`, animationDelay: `${p.delay}s` }}
        >
          <path
            className="sc-stem sc-shape sc-w-midori"
            strokeWidth={1.6}
            d={`M${p.base} ${GROUND_Y} Q${p.cx} ${p.cy} ${p.tx} ${p.ty}`}
          />
          <path className="sc-plume sc-shape sc-w-kin" strokeWidth={0.9} strokeLinecap="round" d={plumeStrands(p)} />
        </g>
      ))}
    </svg>
  );
}
