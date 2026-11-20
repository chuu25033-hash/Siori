import type { Subject } from "@/types";

/** 既定の科目（科目の追加・編集は Phase 3） */
export const DEFAULT_SUBJECTS: readonly Subject[] = [
  { id: "math", name: "数学" },
  { id: "english", name: "英語" },
  { id: "japanese", name: "国語" },
  { id: "science", name: "理科" },
];

export function subjectName(id: string | null): string {
  return DEFAULT_SUBJECTS.find((s) => s.id === id)?.name ?? "科目なし";
}
