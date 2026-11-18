import { DataCenterRuins } from "@/components/canvas/DataCenterRuins";
import { DistantLights } from "@/components/canvas/DistantLights";
import { Train } from "@/components/canvas/Train";
import { RUINS_MIN_CHAPTER } from "@/data/scenery";
import type { ChapterId } from "@/types";

type MidgroundLayerProps = {
  chapter: ChapterId;
  paused: boolean;
  suspended: boolean;
  distantLightCount: number;
  trainSignal?: number;
};

/** 中景 SVG の座標系（16:9）。下端揃えで画面を覆うので、地平線の位置は画面比が変わってもずれない */
const VIEW_W = 1600;
const VIEW_H = 900;
const RAIL_Y = 552;
const HORIZON_Y = 560;

type Pole = { x: number; top: number; bottom: number; w: number };

/**
 * 電柱：x, 上端 y, 下端 y, 太さ。手前ほど高く太い。
 * 中央（タイマー数字の背後）を電線が横切らないよう、左右の2列に分けて画面外へ抜けさせる。
 */
const POLE_ROWS: readonly (readonly Pole[])[] = [
  [
    { x: -120, top: 300, bottom: 800, w: 11 },
    { x: 110, top: 384, bottom: 770, w: 9 },
    { x: 330, top: 470, bottom: 640, w: 5 },
    { x: 470, top: 500, bottom: 600, w: 3.5 },
  ],
  [
    { x: 1250, top: 500, bottom: 600, w: 3.5 },
    { x: 1430, top: 466, bottom: 650, w: 5.5 },
    { x: 1720, top: 380, bottom: 780, w: 9 },
  ],
];

function wirePath(poles: readonly Pole[], sag: number, offset: number) {
  return poles
    .slice(0, -1)
    .map((p, i) => {
      const q = poles[i + 1];
      const y1 = p.top + offset * (p.w / 3);
      const y2 = q.top + offset * (q.w / 3);
      return `M${p.x} ${y1} Q${(p.x + q.x) / 2} ${(y1 + y2) / 2 + sag * (p.w / 4)} ${q.x} ${y2}`;
    })
    .join(" ");
}

export function MidgroundLayer({ chapter, paused, suspended, distantLightCount, trainSignal }: MidgroundLayerProps) {
  return (
    <svg
      className="absolute inset-0 size-full"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <linearGradient id="sc-fog-gradient" className="sc-fog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopOpacity={0} />
          <stop offset="0.55" stopOpacity={0.6} />
          <stop offset="1" stopOpacity={0.15} />
        </linearGradient>
      </defs>

      {chapter >= RUINS_MIN_CHAPTER && <DataCenterRuins />}

      {/* 山並み（奥から手前へ） */}
      <path
        className="sc-ridge-far sc-shape"
        d="M0 430 C120 400 220 360 340 380 S560 420 680 372 S900 300 1040 350 S1280 410 1400 380 S1540 350 1600 368 L1600 600 L0 600 Z"
      />
      <path
        className="sc-ridge-mid sc-shape"
        d="M0 482 C150 442 260 452 380 472 S620 502 760 462 S980 432 1120 466 S1380 502 1600 456 L1600 620 L0 620 Z"
      />

      {/* 霧：第3章までは遠景を覆い、第4章で晴れる */}
      <rect className="sc-fog" x={0} y={300} width={VIEW_W} height={270} fill="url(#sc-fog-gradient)" />

      {/* 集落 */}
      <g className="sc-village sc-shape">
        <path d="M1190 530 L1190 512 L1210 500 L1230 512 L1230 530 Z" />
        <path d="M1250 530 L1250 506 L1276 492 L1302 506 L1302 530 Z" />
        <path d="M1318 530 L1318 514 L1340 502 L1362 514 L1362 530 Z" />
        <path d="M1380 530 L1380 508 L1402 496 L1424 508 L1424 530 Z" />
        <path d="M1440 530 L1440 516 L1460 506 L1480 516 L1480 530 Z" />
      </g>

      {/* 手前の丘 */}
      <path className="sc-ridge-near sc-shape" d="M0 540 C100 516 200 512 300 526 S470 546 560 544 L560 620 L0 620 Z" />
      <path
        className="sc-ridge-near sc-shape"
        d="M1160 548 C1250 526 1380 516 1480 522 S1580 534 1600 532 L1600 620 L1160 620 Z"
      />

      {/* 田んぼとあぜ道 */}
      <rect className="sc-field sc-shape sc-w-midori" x={0} y={HORIZON_Y} width={VIEW_W} height={60} />
      <rect className="sc-field-alt sc-shape sc-w-midori" x={0} y={620} width={VIEW_W} height={80} />
      <rect className="sc-field-near sc-shape sc-w-midori" x={0} y={700} width={VIEW_W} height={200} />
      <path className="sc-levee sc-shape sc-w-midori" strokeWidth={3} d="M0 620 L1600 620 M0 700 L1600 700" />
      <path className="sc-levee sc-shape sc-w-midori" strokeWidth={7} d="M1040 900 C960 780 900 680 860 560" />

      {/* 駅のホームと線路 */}
      <g className="sc-pole sc-shape">
        <rect x={378} y={540} width={150} height={10} />
        <rect x={392} y={520} width={122} height={5} />
        <rect x={398} y={525} width={3} height={15} />
        <rect x={505} y={525} width={3} height={15} />
      </g>
      <path className="sc-rail sc-shape" strokeWidth={2} d={`M0 ${RAIL_Y} L${VIEW_W} ${RAIL_Y}`} />
      <Train chapter={chapter} paused={paused} suspended={suspended} signal={trainSignal} railY={RAIL_Y - 1} />

      <DistantLights count={distantLightCount} />

      {/* 電柱と電線 */}
      {POLE_ROWS.flat().map((p) => (
        <g key={p.x} className="sc-pole sc-shape">
          <rect x={p.x - p.w / 2} y={p.top} width={p.w} height={p.bottom - p.top} />
          <rect x={p.x - p.w * 3} y={p.top + p.w} width={p.w * 6} height={p.w / 2.5} />
        </g>
      ))}
      <path
        className="sc-wire sc-shape"
        strokeWidth={1.2}
        d={POLE_ROWS.map((row) => `${wirePath(row, 30, 1)} ${wirePath(row, 36, 4)}`).join(" ")}
      />

      {/* 庭先（縁側の手前） */}
      <path className="sc-garden sc-shape" d="M0 790 C300 770 600 784 900 778 S1400 768 1600 784 L1600 900 L0 900 Z" />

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
