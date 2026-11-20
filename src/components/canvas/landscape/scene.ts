/**
 * 冬の白夜の構図（viewBox 1600×900、下端揃えで画面を覆う）。
 * 形はすべてシード付きで一度だけ生成し、描画のたびに作り直さない。
 */
import { buildRange } from "@/components/canvas/landscape/mountains";
import { seeded, smoothNoise, smoothPath, type Pt } from "@/components/canvas/landscape/random";
import { buildTown } from "@/components/canvas/landscape/town";
import { conifer, forest, type Tree } from "@/components/canvas/landscape/trees";

export const VIEW_BOX = "0 0 1600 900";
export const ASPECT = "xMidYMax slice";

/** 遠い山並み：空に溶け、静止したぼかしを掛ける */
export const FAR_RANGE = buildRange({
  seed: 11,
  base: 655,
  rough: 20,
  gullies: 16,
  peaks: [
    { x: 40, h: 175, w: 270 },
    { x: 320, h: 238, w: 310 },
    { x: 560, h: 196, w: 250 },
    { x: 790, h: 286, w: 330 },
    { x: 1035, h: 214, w: 270 },
    { x: 1260, h: 268, w: 310 },
    { x: 1480, h: 205, w: 270 },
    { x: 1660, h: 185, w: 250 },
  ],
});

/** 中景の山並み */
export const MID_RANGE = buildRange({
  seed: 23,
  base: 702,
  rough: 13,
  gullies: 14,
  peaks: [
    { x: 150, h: 178, w: 270 },
    { x: 430, h: 124, w: 230 },
    { x: 650, h: 150, w: 250 },
    { x: 960, h: 140, w: 260 },
    { x: 1200, h: 186, w: 290 },
    { x: 1470, h: 152, w: 250 },
  ],
});

/** 手前の丘。中央を低く空け、麓の街を見せる */
export const NEAR_RANGE = buildRange({
  seed: 37,
  base: 742,
  rough: 8,
  gullies: 10,
  peaks: [
    { x: 40, h: 190, w: 300 },
    { x: 370, h: 100, w: 210 },
    { x: 1270, h: 108, w: 220 },
    { x: 1580, h: 198, w: 300 },
  ],
});

const forestRng = seeded(53);

/** 中景の山のふもとに連なる遠い林帯 */
export const FAR_FOREST: Tree = forest(forestRng, {
  from: -20,
  to: 1620,
  baseY: [690, 708],
  height: [12, 36],
  gap: [4, 10],
  widthRatio: 0.3,
});

/** 雪原の左右の木立 */
export const MID_FOREST: Tree = (() => {
  const left = forest(forestRng, { from: -40, to: 420, baseY: [738, 770], height: [60, 175], gap: [13, 32] });
  const right = forest(forestRng, { from: 1180, to: 1650, baseY: [742, 772], height: [60, 185], gap: [13, 32] });
  return { body: `${left.body} ${right.body}`, snow: `${left.snow} ${right.snow}` };
})();

/** 最前景の大木。画面の枠外まで見切れさせ、額縁の効果を作る */
export const NEAR_TREES: Tree = (() => {
  const rng = seeded(71);
  const specs: [number, number][] = [
    [-20, 1040],
    [125, 760],
    [1490, 790],
    [1640, 1060],
  ];
  const trees = specs.map(([x, h]) => conifer(rng, x, 960, h, 0.3));
  return { body: trees.map((t) => t.body).join(" "), snow: trees.map((t) => t.snow).join(" ") };
})();

export const TOWN_SCENE = buildTown(97);

/** 雪原の吹き溜まり（奥から手前へ）。稜線の上端に照り返しの線を引く */
export const SNOW_DRIFTS: { fill: string; crest: string }[] = (() => {
  const rng = seeded(131);
  const bands = [
    { top: 718, amp: 10 },
    { top: 758, amp: 20 },
    { top: 812, amp: 28 },
  ];
  return bands.map(({ top, amp }) => {
    const n = smoothNoise(rng, [
      { amp: 1, freq: 0.006 },
      { amp: 0.45, freq: 0.017 },
      { amp: 0.2, freq: 0.041 },
    ]);
    const pts: Pt[] = [];
    for (let x = -40; x <= 1640; x += 24) pts.push([x, top + n(x) * amp]);
    const crest = smoothPath(pts);
    return { crest, fill: `${crest} L1640 960 L-40 960 Z` };
  });
})();

/** 静止した星々。地平に近いほど疎らにする */
export const STARS: { x: number; y: number; r: number; o: number }[] = (() => {
  const rng = seeded(7);
  const stars = [];
  for (let i = 0; i < 150; i++) {
    const y = Math.pow(rng.next(), 1.6) * 560;
    stars.push({ x: rng.range(0, 1600), y, r: rng.range(0.35, 1.25), o: rng.range(0.25, 0.9) * (1 - y / 700) });
  }
  return stars;
})();
