import type { ChapterId, TimeOfDay } from "@/types";

export type SkyKey = TimeOfDay | "mist" | "daybreak" | "wireframe";

/**
 * 第1〜3章は実時刻の空（章の色味は別レイヤーで重ねる）、
 * 第4章以降は章固有の空を優先する（CLAUDE.md §5.3）。
 */
export function getSkyKey(chapter: ChapterId, timeOfDay: TimeOfDay, wireframe: boolean): SkyKey {
  if (wireframe) return "wireframe";
  if (chapter === 4) return "mist";
  if (chapter === 5) return "daybreak";
  return timeOfDay;
}
