/** 灯のバランス値（CLAUDE.md §4.2〜4.3） */
export const LAMPS_PER_MINUTE = 1;
export const RESONANCE_MULTIPLIER = 1.2;
export const RITSUDO_COMPLETE_BONUS = 5;
/** これ未満の計測は記録しない */
export const MIN_SESSION_MINUTES = 1;

/** 「灯をともして翌日へ」の消費量 */
export const LAMP_COST_PER_DAY = 30;
/** 動作確認用の「+30灯」ボタンで得る灯 */
export const DEBUG_LAMP_GRANT = 30;

export const DAYS_IN_DECEMBER = 31;
export const MAX_CHAPTER = 5;

/** 律動の既定（分） */
export const RITSUDO = {
  focusMinutes: 25,
  breakMinutes: 5,
  longBreakMinutes: 15,
  cyclesBeforeLongBreak: 4,
} as const;

/** ふりかえりメモの最大文字数 */
export const MAX_REFLECTION_LENGTH = 140;
