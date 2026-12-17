import { sanitizeReflection } from "@/features/study/reflection";
import type { ID, StudyLog } from "@/types";

/** public.study_logs の1行（supabase/migrations 参照） */
export type StudyLogRow = {
  user_id: ID;
  id: ID;
  date: string;
  started_at: string;
  ended_at: string;
  subject_id: ID | null;
  mode: StudyLog["mode"];
  minutes: number;
  completed: boolean;
  resonance: boolean;
  lamps_earned: number;
  reflection: string | null;
};

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

export function toStudyLogRow(log: StudyLog, userId: ID): StudyLogRow {
  return {
    user_id: userId,
    id: log.id,
    date: log.date,
    started_at: log.startedAt,
    ended_at: log.endedAt,
    subject_id: log.subjectId,
    mode: log.mode,
    minutes: log.minutes,
    completed: log.completed,
    resonance: log.resonance,
    lamps_earned: log.lampsEarned,
    // DB の check 制約（140文字）で送信ごと弾かれないよう、送る前に整える
    reflection: (log.reflection && sanitizeReflection(log.reflection)) ?? null,
  };
}

function toIso(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const time = Date.parse(value);
  // DB は "+00:00" 形式で返すので、端末で作る記録と同じ "Z" 形式に揃える（並べ替えを文字列比較で行うため）
  return Number.isNaN(time) ? null : new Date(time).toISOString();
}

/** DB から返った行を検証して StudyLog に戻す。形が合わなければ null */
export function fromStudyLogRow(value: unknown): StudyLog | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  const startedAt = toIso(v.started_at);
  const endedAt = toIso(v.ended_at);
  if (
    typeof v.id !== "string" ||
    typeof v.date !== "string" ||
    !DATE_KEY.test(v.date) ||
    !startedAt ||
    !endedAt ||
    !(v.subject_id === null || typeof v.subject_id === "string") ||
    (v.mode !== "ritsudo" && v.mode !== "mukyu") ||
    typeof v.minutes !== "number" ||
    typeof v.completed !== "boolean" ||
    typeof v.resonance !== "boolean" ||
    typeof v.lamps_earned !== "number" ||
    !(v.reflection === null || v.reflection === undefined || typeof v.reflection === "string")
  ) {
    return null;
  }
  const log: StudyLog = {
    id: v.id,
    date: v.date,
    startedAt,
    endedAt,
    subjectId: v.subject_id,
    mode: v.mode,
    minutes: v.minutes,
    completed: v.completed,
    resonance: v.resonance,
    lampsEarned: v.lamps_earned,
  };
  // 別の経路で書き込まれた値でも、端末に入る前に同じ規則で整える
  const reflection = typeof v.reflection === "string" ? sanitizeReflection(v.reflection) : undefined;
  if (reflection) log.reflection = reflection;
  return log;
}
