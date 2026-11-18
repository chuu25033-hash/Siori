/**
 * 中景 SVG の共通座標系（16:9）。3枚の SVG（遠景・動く層・近景）で共有し、重ね位置を揃える。
 * 下端揃えで画面を覆うので、地平線の位置は画面比が変わってもずれない。
 */
export const VIEW_W = 1600;
export const VIEW_H = 900;
export const VIEW_BOX = `0 0 ${VIEW_W} ${VIEW_H}`;
export const ASPECT = "xMidYMax slice";

export const RAIL_Y = 552;
export const HORIZON_Y = 560;
/** 田んぼのあぜ道が収束する消失点 */
export const VANISHING_POINT = { x: 800, y: 520 } as const;

/**
 * 決まった種から 0〜1 の擬似乱数を返す（毎回同じ形になるよう Math.random は使わない）。
 * 稜線や生け垣の凹凸を「手で切ったような」不揃いにするために使う。
 * Math.sin 等は実行環境で末尾の桁が揃わずハイドレーション不一致になるため、整数演算だけで混ぜる。
 */
export function hash01(seed: number): number {
  let x = Math.floor(seed * 1000) | 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

/** 木々の茂った稜線（小さな丸い凹凸が連なる）を閉じたパスで返す */
export function bumpyRidge(x0: number, x1: number, baseY: number, bottomY: number, amp: number, step: number, seed: number) {
  let d = `M${x0} ${baseY}`;
  let x = x0;
  let i = 0;
  while (x < x1) {
    const w = step * (0.7 + hash01(seed + i) * 0.6);
    const h = amp * (0.5 + hash01(seed + i * 3.1) * 0.8);
    const nx = Math.min(x + w, x1);
    const y = baseY + amp * 0.1 * hash01(seed + i * 7);
    d += ` C${(x + w * 0.15).toFixed(1)} ${(baseY - h).toFixed(1)} ${(nx - w * 0.15).toFixed(1)} ${(baseY - h).toFixed(1)} ${nx.toFixed(1)} ${y.toFixed(1)}`;
    x = nx;
    i++;
  }
  return `${d} L${x1} ${bottomY} L${x0} ${bottomY} Z`;
}
