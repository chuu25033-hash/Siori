/**
 * 風景の形を作るための小さな道具。シード付きの乱数で、描画のたびに同じ形になるようにする（CLAUDE.md §5.2）。
 */

export type Pt = readonly [number, number];

/** mulberry32：軽量で偏りの少ないシード付き乱数 */
export function seeded(seed: number) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (min: number, max: number) => min + next() * (max - min),
    int: (min: number, max: number) => Math.floor(min + next() * (max - min + 1)),
  };
}

export type Rng = ReturnType<typeof seeded>;

/** 位相をずらした正弦波の重ね合わせ。なめらかな起伏（山肌の凹凸・雪原のうねり）に使う */
export function smoothNoise(rng: Rng, octaves: { amp: number; freq: number }[]) {
  const waves = octaves.map((o) => ({ ...o, phase: rng.range(0, Math.PI * 2) }));
  return (x: number) => waves.reduce((sum, w) => sum + w.amp * Math.sin(x * w.freq + w.phase), 0);
}

const f = (n: number) => n.toFixed(1);

/** 点列を Catmull-Rom から変換した3次ベジェ曲線でなめらかにつなぐ（先頭の M を含む） */
export function smoothPath(points: readonly Pt[]): string {
  if (points.length < 2) return "";
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

/** 折れ線（閉じる） */
export function polygon(points: readonly Pt[]): string {
  return `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join(" L")} Z`;
}
