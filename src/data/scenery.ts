import type { ChapterId, TimeOfDay } from "@/types";

/** 一両電車：次に走るまでの間隔と、画面を横切る所要時間 */
export const TRAIN_INTERVAL_MS = { min: 40_000, max: 180_000 } as const;
export const TRAIN_CROSS_MS = 36_000;
/** この章以降、電車の窓から乗客の影が消える */
export const EMPTY_TRAIN_MIN_CHAPTER: ChapterId = 2;

/** 走査線グリッチ */
export const GLITCH_INTERVAL_MS = { min: 30_000, max: 60_000 } as const;
export const GLITCH_DURATION_MS = 150;
export const GLITCH_MIN_CHAPTER: ChapterId = 3;
/** この章以降、SF 色（シアン系）を使ってよい */
export const SF_COLOR_MIN_CHAPTER: ChapterId = 4;

/** この章以降、霧が晴れてデータセンターの遺構が現れる */
export const RUINS_MIN_CHAPTER: ChapterId = 4;

export const MAX_DISTANT_LIGHTS = 14;

/** 時間帯の開始時刻（時）。夜は evening の終わりから dawn の始まりまで */
export const TIME_OF_DAY_START_HOUR: Record<Exclude<TimeOfDay, "night">, number> = {
  dawn: 4,
  day: 7,
  evening: 16,
};
export const NIGHT_START_HOUR = 19;

/** Canvas の描画解像度の上限（高 DPI での負荷を抑える） */
export const MAX_DEVICE_PIXEL_RATIO = 2;

/** Canvas の描画間隔（約30fps）。置き時計として長時間動かすため間引く */
export const FRAME_INTERVAL_MS = 1000 / 30;
/** パーティクルの色を CSS 変数から読み直す間隔 */
export const PALETTE_REFRESH_MS = 1000;
/** 空の色の補間時間（scenery.css の transition と揃える）。省電力時はこの後に静止画を描き直す */
export const SKY_TRANSITION_MS = 5000;

/** 遠くの灯りの既定数（Phase 1〜3 の擬似データ。Phase 4 でオンライン数に置き換える） */
export const DEFAULT_DISTANT_LIGHTS = 6;

/**
 * 同時に表示される Canvas パーティクルの合計上限（CLAUDE.md §4.3.4）。
 * 空と地上の組み合わせ（getParticleKinds）のどれでも合計がこれを超えないよう、種類ごとの数を決める。
 *   昼(玉ボケ+葉)=16 / 夜(星+葉)=24 / 第3章(星+蛍)=30 / 第4章〜(星座+データ片)=30
 */
export const MAX_PARTICLES = 30;
export const PARTICLE_COUNTS = {
  bokeh: 10,
  leaves: 6,
  stars: 18,
  fireflies: 12,
  constellation: 12,
  data: 18,
} as const;

/** 風景の時間帯を判定し直す間隔（実時刻の変化に追従させる） */
export const CLOCK_REFRESH_MS = 60_000;
