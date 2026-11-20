/**
 * 連なる雪山の稜線と、その陰影（光の当たる面・影の面・雪の筋）を生成する。
 * 光は左上（月の側）から当たるものとし、各峰の左の斜面を明るく、右の斜面を影にする。
 */
import { seeded, smoothNoise, smoothPath, type Pt } from "@/components/canvas/landscape/random";

export type PeakSpec = { x: number; h: number; w: number };

export type RangeSpec = {
  seed: number;
  /** 山のふもと（この下は手前の層に隠れる） */
  base: number;
  peaks: PeakSpec[];
  /** 稜線の細かな凹凸の強さ */
  rough: number;
  /** 雪の筋の本数（峰ひとつあたり） */
  gullies: number;
  /** 描く範囲（左右）。省略時は画面幅いっぱい */
  from?: number;
  to?: number;
};

export type MountainRange = {
  /** 最も高い峰の y と、ふもとの y（光の面のグラデーションを山の高さに合わせるため） */
  top: number;
  base: number;
  /** 山全体のシルエット（影の面の色で塗る） */
  silhouette: string;
  /** 光の当たる斜面 */
  litFaces: string;
  /** 光の当たる斜面に刻まれる沢の影 */
  shadowGullies: string;
  /** 影の斜面で、かすかに光を拾う雪の尾根 */
  snowRidges: string;
};

const STEP = 14;
const SPINE_POINTS = 10;
/** 頂の丸み（0 に近いほど尖る） */
const SUMMIT_ROUNDING = 0.006;

export function buildRange(spec: RangeSpec): MountainRange {
  const rng = seeded(spec.seed);
  const from = spec.from ?? -60;
  const to = spec.to ?? 1660;
  const noise = smoothNoise(rng, [
    { amp: 1, freq: 0.021 },
    { amp: 0.55, freq: 0.047 },
    { amp: 0.3, freq: 0.11 },
  ]);

  // 峰ごとに左右の裾の広がりを変え、頂はわずかに丸める（左右対称の三角にしない）
  const skews = spec.peaks.map(() => rng.range(-0.28, 0.28));
  // 峰ごとの山形の最大値を取ると、峰と峰の間に自然な鞍部ができる。凹凸は高いところほど強くする
  const ridgeY = (x: number) => {
    let lift = 0;
    spec.peaks.forEach((p, i) => {
      const w = p.w * (x < p.x ? 1 - skews[i] : 1 + skews[i]);
      const u = Math.sqrt(((x - p.x) / w) ** 2 + SUMMIT_ROUNDING);
      lift = Math.max(lift, p.h * Math.exp(-2.3 * Math.pow(u, 1.35)));
    });
    return spec.base - lift - noise(x) * spec.rough * (0.35 + lift / 260);
  };

  const ridge: Pt[] = [];
  for (let x = from; x <= to; x += STEP) ridge.push([x, ridgeY(x)]);
  const bottom = spec.base + 60;
  const silhouette = `${smoothPath(ridge)} L${to} ${bottom} L${from} ${bottom} Z`;

  const peaks = [...spec.peaks].sort((a, b) => a.x - b.x);
  // 隣り合う峰の間で最も低い点を鞍部とし、斜面の範囲をそこで区切る
  const saddle = (a: number, b: number) => {
    let best = a;
    for (let x = a; x <= b; x += 4) if (ridgeY(x) > ridgeY(best)) best = x;
    return best;
  };

  const lit: string[] = [];
  const shadowGullies: string[] = [];
  const snowRidges: string[] = [];

  peaks.forEach((peak, i) => {
    const left = i === 0 ? Math.max(from, peak.x - peak.w * 1.8) : saddle(peaks[i - 1].x, peak.x);
    const right = i === peaks.length - 1 ? Math.min(to, peak.x + peak.w * 1.8) : saddle(peak.x, peaks[i + 1].x);
    const top = ridgeY(peak.x);

    // 峰から裾へ下りる稜（光と影の境目）。少し右へ流れながらうねる
    const spine: Pt[] = [];
    for (let k = 0; k <= SPINE_POINTS; k++) {
      const t = k / SPINE_POINTS;
      const y = top + (bottom - top) * t;
      const x = peak.x + peak.w * 0.45 * Math.pow(t, 0.75) + Math.sin(t * 6 + i * 1.7) * 14 * t + noise(y * 3) * 6 * t;
      spine.push([x, y]);
    }

    const leftRidge: Pt[] = [];
    for (let x = left; x < peak.x; x += STEP / 2) leftRidge.push([x, ridgeY(x)]);
    leftRidge.push([peak.x, top]);
    const face = [...leftRidge, ...spine.slice(1)];
    // 谷の側の縁は真下へ落とさず、谷筋に沿って峰の側へ斜めに下ろす（縦の境目を作らない）
    const valleyFoot = left + (peak.x - left) * 0.45;
    lit.push(`${smoothPath(face)} L${valleyFoot.toFixed(1)} ${bottom} Z`);

    const gully = (startX: number, dir: number, len: number, wobble: number): string => {
      const sy = ridgeY(startX) + 3;
      const pts: Pt[] = [];
      for (let k = 0; k <= 4; k++) {
        const t = k / 4;
        pts.push([startX + dir * len * 0.35 * t + rng.range(-wobble, wobble) * t, sy + len * t]);
      }
      return smoothPath(pts);
    };

    for (let g = 0; g < spec.gullies; g++) {
      const depth = bottom - top;
      const lx = left + (peak.x - left) * rng.range(0.2, 0.97);
      shadowGullies.push(gully(lx, -1, depth * rng.range(0.07, 0.32), 5));
      const rx = peak.x + (right - peak.x) * rng.range(0.05, 0.85);
      snowRidges.push(gully(rx, 1, depth * rng.range(0.06, 0.28), 4));
    }
  });

  const top = Math.min(...ridge.map(([, y]) => y));
  return {
    top,
    base: spec.base,
    silhouette,
    litFaces: lit.join(" "),
    shadowGullies: shadowGullies.join(" "),
    snowRidges: snowRidges.join(" "),
  };
}
