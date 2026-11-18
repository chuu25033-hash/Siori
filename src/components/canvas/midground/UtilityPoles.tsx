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

/** 腕木に並ぶ碍子の位置（電柱の太さに対する倍率） */
const INSULATOR_OFFSETS = [-2.6, -1.1, 1.1, 2.6];
/** 電線を張る碍子（外側の2本）と、一段下を通る通信線 */
const WIRE_OFFSETS = [-2.6, 2.6];

const armY = (p: Pole) => p.top + p.w * 1.4;
const insulatorTop = (p: Pole) => armY(p) - p.w * 1.1;

/** 根元に向かってわずかに太くなる柱 */
function polePath(p: Pole) {
  const t = p.w * 0.42;
  const b = p.w * 0.58;
  return `M${p.x - t} ${p.top} L${p.x + t} ${p.top} L${p.x + b} ${p.bottom} L${p.x - b} ${p.bottom} Z`;
}

/** 碍子：笠が二段重なった磁器の形 */
function insulatorPath(cx: number, base: number, w: number) {
  const r = w * 0.5;
  const h = w * 1.1;
  return [
    `M${cx - r} ${base} Q${cx} ${base - h * 0.32} ${cx + r} ${base}`,
    `L${cx + r * 0.55} ${base - h * 0.45}`,
    `Q${cx} ${base - h * 0.75} ${cx - r * 0.55} ${base - h * 0.45} Z`,
    `M${cx - r * 0.35} ${base - h * 0.55} Q${cx} ${base - h * 1.05} ${cx + r * 0.35} ${base - h * 0.55} Z`,
  ].join(" ");
}

function catenary(a: Pole, b: Pole, offset: number, dropRatio: number, sag: number) {
  const x1 = a.x + offset * a.w;
  const x2 = b.x + offset * b.w;
  const y1 = insulatorTop(a) + a.w * dropRatio;
  const y2 = insulatorTop(b) + b.w * dropRatio;
  return `M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * ((a.w + b.w) / 8)} ${x2} ${y2}`;
}

/** 電柱（腕木・碍子付き）と、緩やかに垂れる電線 */
export function UtilityPoles() {
  const poles = POLE_ROWS.flat();
  const wires = POLE_ROWS.flatMap((row) =>
    row.slice(0, -1).flatMap((a, i) => {
      const b = row[i + 1];
      return [
        ...WIRE_OFFSETS.map((o) => catenary(a, b, o, 0, 30)),
        catenary(a, b, 0, 4.5, 40), // 一段下の通信線は太く、深く垂れる
      ];
    }),
  );

  return (
    <g>
      <path className="sc-wire sc-shape" strokeWidth={1} d={wires.join(" ")} />
      {poles.map((p) => (
        <g key={p.x} className="sc-shape">
          <path className="sc-pole sc-shape" d={polePath(p)} />
          {/* 腕木 */}
          <path
            className="sc-pole sc-shape"
            d={`M${p.x - p.w * 3.1} ${armY(p)} L${p.x + p.w * 3.1} ${armY(p)} L${p.x + p.w * 3} ${armY(p) + p.w * 0.45} L${p.x - p.w * 3} ${armY(p) + p.w * 0.45} Z`}
          />
          {/* 腕木を支える斜めの支線 */}
          <path
            className="sc-wire sc-shape"
            strokeWidth={Math.max(0.6, p.w * 0.12)}
            d={`M${p.x - p.w * 1.8} ${armY(p) + p.w * 0.4} L${p.x} ${armY(p) + p.w * 2.2} L${p.x + p.w * 1.8} ${armY(p) + p.w * 0.4}`}
          />
          {INSULATOR_OFFSETS.map((o) => (
            <path key={o} className="sc-insulator sc-shape sc-w-kin" d={insulatorPath(p.x + o * p.w, armY(p), p.w)} />
          ))}
          {/* 通信線の留め具 */}
          <rect className="sc-insulator sc-shape" x={p.x - p.w * 0.5} y={insulatorTop(p) + p.w * 4.2} width={p.w} height={p.w * 0.5} rx={p.w * 0.2} />
        </g>
      ))}
    </g>
  );
}
