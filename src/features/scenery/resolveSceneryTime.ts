import type { TimeOfDay } from "@/types";

/**
 * 縁側の風景の時間帯を、実時刻とテーマ（昼/夜の縁側）から決める。
 * UI の文字色はテーマに従うため、空の明るさをテーマと揃えて可読性を保つ（CLAUDE.md §4.3.3）。
 * - 夜の縁側：常に夜空
 * - 昼の縁側：実時刻の空。ただし実時刻が夜なら夕方の空で代える（明るい空に墨色の文字を載せるため）
 */
export function resolveSceneryTime(realTime: TimeOfDay, isNight: boolean): TimeOfDay {
  if (isNight) return "night";
  return realTime === "night" ? "evening" : realTime;
}
