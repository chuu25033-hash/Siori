import { parseDateKey } from "@/lib/date";
import type { DateKey, ID, StudyLog, Subject } from "@/types";

const MS_PER_DAY = 86_400_000;

export function totalMinutes(logs: readonly StudyLog[]): number {
  return logs.reduce((sum, log) => sum + log.minutes, 0);
}

/** 実日付ごとの学習時間（分） */
export function minutesByDate(logs: readonly StudyLog[]): Map<DateKey, number> {
  const map = new Map<DateKey, number>();
  for (const log of logs) map.set(log.date, (map.get(log.date) ?? 0) + log.minutes);
  return map;
}

/** 机に向かった日数（連続でなくてよい） */
export function studyDayCount(logs: readonly StudyLog[]): number {
  return new Set(logs.map((log) => log.date)).size;
}

/** 科目ごとの学習時間（分）。科目なしは null キー */
export function minutesBySubject(logs: readonly StudyLog[]): Map<string | null, number> {
  const map = new Map<string | null, number>();
  for (const log of logs) map.set(log.subjectId, (map.get(log.subjectId) ?? 0) + log.minutes);
  return map;
}

export function reflectionsNewestFirst(logs: readonly StudyLog[]): StudyLog[] {
  return logs.filter((log) => log.reflection?.trim()).sort((a, b) => b.endedAt.localeCompare(a.endedAt));
}

/** 今日の共鳴科目。実日付で日替わりにし、設定なしでも毎日違う科目に光が当たるようにする */
export function getResonanceSubjectId(subjects: readonly Subject[], today: DateKey): ID | null {
  if (subjects.length === 0) return null;
  const dayIndex = Math.round(parseDateKey(today).getTime() / MS_PER_DAY);
  return subjects[((dayIndex % subjects.length) + subjects.length) % subjects.length].id;
}
