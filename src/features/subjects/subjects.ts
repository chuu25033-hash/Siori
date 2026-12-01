import { MAX_SUBJECT_NAME_LENGTH, MAX_SUBJECTS, NO_SUBJECT_LABEL } from "@/data/subjects";
import type { ID, Subject } from "@/types";

/** 操作の結果。うまくいかないときは、責めない添え書きを返す（CLAUDE.md §1.3） */
export type SubjectEditResult = { ok: true; subjects: Subject[] } | { ok: false; note: string };

export const SUBJECT_NOTES = {
  empty: "名を、ひとこと添えてください",
  tooLong: `名は${MAX_SUBJECT_NAME_LENGTH}文字までにしておきましょう`,
  duplicate: "同じ名の科目が、もうあるようです",
  full: `並べられる科目は${MAX_SUBJECTS}までのようです`,
  missing: "その科目は、見当たらないようです",
} as const;

/** 前後の空白を除き、内側の連続した空白は一つにまとめる */
export function normalizeSubjectName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

export function activeSubjects(subjects: readonly Subject[]): Subject[] {
  return subjects.filter((s) => !s.archived);
}

export function canAddSubject(subjects: readonly Subject[]): boolean {
  return activeSubjects(subjects).length < MAX_SUBJECTS;
}

/** 過去の記録の科目名。しまった科目でも名前を返す */
export function subjectName(subjects: readonly Subject[], id: ID | null): string {
  return subjects.find((s) => s.id === id)?.name ?? NO_SUBJECT_LABEL;
}

/** 名前の妥当性。問題なければ null。exceptId は名前を改める科目自身（重なり判定から除く） */
export function checkSubjectName(subjects: readonly Subject[], name: string, exceptId?: ID): string | null {
  const normalized = normalizeSubjectName(name);
  if (!normalized) return SUBJECT_NOTES.empty;
  if ([...normalized].length > MAX_SUBJECT_NAME_LENGTH) return SUBJECT_NOTES.tooLong;
  // しまった科目と同名だと、戻したときに見分けがつかなくなるので含めて判定する
  if (subjects.some((s) => s.id !== exceptId && s.name === normalized)) return SUBJECT_NOTES.duplicate;
  return null;
}

export function addSubject(subjects: readonly Subject[], name: string, id: ID): SubjectEditResult {
  if (!canAddSubject(subjects)) return { ok: false, note: SUBJECT_NOTES.full };
  const note = checkSubjectName(subjects, name);
  if (note) return { ok: false, note };
  return { ok: true, subjects: [...subjects, { id, name: normalizeSubjectName(name) }] };
}

export function renameSubject(subjects: readonly Subject[], id: ID, name: string): SubjectEditResult {
  if (!subjects.some((s) => s.id === id)) return { ok: false, note: SUBJECT_NOTES.missing };
  const note = checkSubjectName(subjects, name, id);
  if (note) return { ok: false, note };
  const normalized = normalizeSubjectName(name);
  return { ok: true, subjects: subjects.map((s) => (s.id === id ? { ...s, name: normalized } : s)) };
}

export function archiveSubject(subjects: readonly Subject[], id: ID): SubjectEditResult {
  if (!subjects.some((s) => s.id === id)) return { ok: false, note: SUBJECT_NOTES.missing };
  return { ok: true, subjects: subjects.map((s) => (s.id === id ? { ...s, archived: true } : s)) };
}

export function restoreSubject(subjects: readonly Subject[], id: ID): SubjectEditResult {
  const target = subjects.find((s) => s.id === id);
  if (!target) return { ok: false, note: SUBJECT_NOTES.missing };
  if (!target.archived) return { ok: true, subjects: [...subjects] };
  if (!canAddSubject(subjects)) return { ok: false, note: SUBJECT_NOTES.full };
  return {
    ok: true,
    // archived: false を残さず項目ごと外し、しまう前と同じ形に戻す
    subjects: subjects.map((s) => (s.id === id ? { id: s.id, name: s.name } : s)),
  };
}

/** LocalStorage から読んだ値が科目の一覧として使えるか */
export function isSubjectList(value: unknown): value is Subject[] {
  return (
    Array.isArray(value) &&
    value.every((item: unknown) => {
      if (typeof item !== "object" || item === null) return false;
      const v = item as Record<string, unknown>;
      return (
        typeof v.id === "string" &&
        typeof v.name === "string" &&
        (v.archived === undefined || typeof v.archived === "boolean")
      );
    })
  );
}
