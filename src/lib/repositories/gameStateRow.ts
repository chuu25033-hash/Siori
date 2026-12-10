import { DAYS_IN_DECEMBER, MAX_CHAPTER } from "@/data/balance";
import { isSubjectList } from "@/features/subjects/subjects";
import type { ChapterId, CloudSnapshot, ID } from "@/types";

/** public.game_states の1行（supabase/migrations 参照）。updated_at は Repository が添える */
export type GameStateRow = {
  user_id: ID;
  lamps: number;
  total_lamps_earned: number;
  chapter: number;
  world_day: number;
  unlocked_archives: string[];
  read_archives: string[];
  completed_missions: string[];
  subjects: CloudSnapshot["subjects"];
};

export function toGameStateRow(snapshot: CloudSnapshot, userId: ID): GameStateRow {
  const { progress, subjects } = snapshot;
  return {
    user_id: userId,
    lamps: progress.lamps,
    total_lamps_earned: progress.totalLampsEarned,
    chapter: progress.chapter,
    world_day: progress.worldDay,
    unlocked_archives: progress.unlockedArchives,
    read_archives: progress.readArchives,
    completed_missions: progress.completedMissions,
    subjects,
  };
}

const isCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0;

const isInRange = (value: unknown, max: number): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= max;

const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item: unknown) => typeof item === "string");

/** DB から返った行を検証して CloudSnapshot に戻す。形が合わなければ null */
export function fromGameStateRow(value: unknown): CloudSnapshot | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  if (
    !isCount(v.lamps) ||
    !isCount(v.total_lamps_earned) ||
    !isInRange(v.chapter, MAX_CHAPTER) ||
    !isInRange(v.world_day, DAYS_IN_DECEMBER) ||
    !isStringList(v.unlocked_archives) ||
    !isStringList(v.read_archives) ||
    !isStringList(v.completed_missions) ||
    !isSubjectList(v.subjects)
  ) {
    return null;
  }
  return {
    progress: {
      lamps: v.lamps,
      totalLampsEarned: v.total_lamps_earned,
      chapter: v.chapter as ChapterId,
      worldDay: v.world_day,
      unlockedArchives: v.unlocked_archives,
      readArchives: v.read_archives,
      completedMissions: v.completed_missions,
    },
    subjects: v.subjects,
  };
}
