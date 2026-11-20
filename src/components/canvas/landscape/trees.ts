/**
 * 不揃いで自然な針葉樹のシルエット。段ごとに枝の張り・垂れ・左右差をばらつかせ、
 * 木そのものも少し傾ける（左右対称のアイコンのような木にしない）。
 */
import { polygon, type Pt, type Rng } from "@/components/canvas/landscape/random";

export type Tree = {
  /** 幹と枝のシルエット */
  body: string;
  /** 枝の上に積もった雪 */
  snow: string;
};

export function conifer(rng: Rng, x: number, baseY: number, height: number, widthRatio = 0.36): Tree {
  const tiers = rng.int(9, 15);
  const halfW = height * widthRatio * rng.range(0.8, 1.15);
  const lean = rng.range(-0.06, 0.06) * height;
  const trunkW = Math.max(1, halfW * 0.07);
  const left: Pt[] = [[x - trunkW, baseY]];
  const right: Pt[] = [[x + trunkW, baseY]];
  const snow: string[] = [];
  const skirt = rng.range(0.04, 0.12); // 下枝が始まる高さ（幹が見える部分）

  for (let i = 0; i < tiers; i++) {
    const t = skirt + (1 - skirt) * (i / tiers);
    const next = skirt + (1 - skirt) * ((i + 1) / tiers);
    const y = baseY - height * t;
    const yNext = baseY - height * next;
    const cx = x + lean * t;
    // 上へ行くほど細く、段ごとに張り出しを揺らす。たまに枝が欠けたように短い段を混ぜる
    const taper = Math.pow(1 - t, 0.92);
    const sparse = rng.next() < 0.12 ? 0.55 : 1;
    const wl = halfW * taper * rng.range(0.7, 1.25) * sparse;
    const wr = halfW * taper * rng.range(0.7, 1.25) * (rng.next() < 0.12 ? 0.55 : 1);
    const droop = height * rng.range(0.012, 0.03);
    const notch = 0.22 + rng.next() * 0.18;

    // 枝先は垂れ、付け根は一段上で幹に戻る
    const lTip: Pt = [cx - wl, y + droop];
    const lMid: Pt = [cx - wl * 0.55, y - (y - yNext) * 0.15];
    const lNotch: Pt = [cx - wl * notch, yNext + (y - yNext) * 0.2];
    const rTip: Pt = [cx + wr, y + droop * rng.range(0.6, 1.3)];
    const rMid: Pt = [cx + wr * 0.55, y - (y - yNext) * 0.15];
    const rNotch: Pt = [cx + wr * notch, yNext + (y - yNext) * 0.2];
    left.push(lTip, lMid, lNotch);
    right.push(rTip, rMid, rNotch);

    // 枝の上面に薄く雪を載せる（左＝月の側を厚めに）
    const th = Math.max(0.8, height * 0.006);
    snow.push(
      polygon([lNotch, lMid, [lTip[0] + wl * 0.08, lTip[1] - th * 0.4], [lMid[0], lMid[1] + th * 1.6], [lNotch[0], lNotch[1] + th]]),
    );
    if (rng.next() < 0.6) {
      snow.push(polygon([rNotch, rMid, [rMid[0] + wr * 0.2, rMid[1] + th * 1.2], [rNotch[0], rNotch[1] + th * 0.8]]));
    }
  }

  const top: Pt = [x + lean + rng.range(-1, 1), baseY - height * rng.range(1.02, 1.08)];
  const body = polygon([...left, top, ...right.reverse()]);
  return { body, snow: snow.join(" ") };
}

export type ForestSpec = {
  from: number;
  to: number;
  /** 根元の y（範囲内でばらつく） */
  baseY: [number, number];
  height: [number, number];
  gap: [number, number];
  widthRatio?: number;
};

/** 横に連なる林。手前ほど疎らに、奥ほど密にする */
export function forest(rng: Rng, spec: ForestSpec): Tree {
  const bodies: string[] = [];
  const snows: string[] = [];
  for (let x = spec.from; x <= spec.to; x += rng.range(spec.gap[0], spec.gap[1])) {
    const tree = conifer(
      rng,
      x,
      rng.range(spec.baseY[0], spec.baseY[1]),
      rng.range(spec.height[0], spec.height[1]),
      spec.widthRatio,
    );
    bodies.push(tree.body);
    snows.push(tree.snow);
  }
  return { body: bodies.join(" "), snow: snows.join(" ") };
}
