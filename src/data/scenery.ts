/**
 * Canvas の粒子数。合計 MAX_PARTICLES を超えないこと（CLAUDE.md §5.2）。
 * 遠くの粉雪・中景の雪・手前の大きくぼけた雪・空気中のダイヤモンドダスト
 */
export const MAX_PARTICLES = 80;
export const SNOW_COUNTS = { far: 34, mid: 20, near: 8, dust: 16 } as const;

/** 玄関の控えめな雪：窓辺より少なく、遅く降らせる（CLAUDE.md §3.1） */
export const QUIET_SNOW_COUNTS = { far: 26, mid: 10, near: 3, dust: 6 } as const;
export const QUIET_SNOW_SPEED = 0.55;
/** 玄関で「滞在をはじめる」を押してから、灯がともりきって窓辺へ移るまで（entrance.css の transition と揃える） */
export const ENTRANCE_LIGHT_MS = 1100;

/** 風（横流れ）の基本の速さと、ゆっくりした強弱（px/秒） */
export const WIND = { base: 7, gust: 9, gustRate: 0.07 } as const;

/** Canvas の描画解像度の上限（高 DPI での負荷を抑える） */
export const MAX_DEVICE_PIXEL_RATIO = 2;
/** Canvas の描画間隔（約30fps）。置き時計として長時間動かすため間引く */
export const FRAME_INTERVAL_MS = 1000 / 30;

/** 「翌日へ」のフェード：暗くなるまで → 日付を変える → 明けるまで */
export const DAY_TURN_DIM_MS = 900;
export const DAY_TURN_RISE_MS = 1100;
/** 情景テキスト・お知らせを表示しておく時間 */
export const SCENE_NOTE_VISIBLE_MS = 7000;

/** フォーカスモード中、マウス移動で周縁 UI を再表示しておく時間 */
export const FOCUS_WAKE_MS = 3000;
