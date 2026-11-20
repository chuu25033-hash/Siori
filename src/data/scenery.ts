/** 降る雪の粒子数。合計 MAX_PARTICLES を超えないこと（CLAUDE.md §5.2） */
export const MAX_PARTICLES = 70;
export const SNOW_COUNTS = { far: 40, near: 22 } as const;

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
