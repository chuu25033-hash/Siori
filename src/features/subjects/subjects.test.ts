import { describe, expect, it } from "vitest";
import { DEFAULT_SUBJECTS, MAX_SUBJECT_NAME_LENGTH, MAX_SUBJECTS, NO_SUBJECT_LABEL } from "@/data/subjects";
import {
  activeSubjects,
  addSubject,
  archiveSubject,
  checkSubjectName,
  isSubjectList,
  normalizeSubjectName,
  renameSubject,
  restoreSubject,
  SUBJECT_NOTES,
  subjectName,
} from "@/features/subjects/subjects";
import type { Subject } from "@/types";

const base: Subject[] = [...DEFAULT_SUBJECTS];

function filled(count: number): Subject[] {
  return Array.from({ length: count }, (_, i) => ({ id: `s${i}`, name: `科目${i}` }));
}

describe("normalizeSubjectName", () => {
  it("前後の空白を除き、内側の空白をまとめる", () => {
    expect(normalizeSubjectName("  世界　 史  ")).toBe("世界 史");
  });
});

describe("checkSubjectName", () => {
  it("空白だけの名は受け取らない", () => {
    expect(checkSubjectName(base, "   ")).toBe(SUBJECT_NOTES.empty);
  });

  it("長すぎる名は受け取らない", () => {
    expect(checkSubjectName(base, "あ".repeat(MAX_SUBJECT_NAME_LENGTH))).toBeNull();
    expect(checkSubjectName(base, "あ".repeat(MAX_SUBJECT_NAME_LENGTH + 1))).toBe(SUBJECT_NOTES.tooLong);
  });

  it("しまった科目も含めて、同じ名は重ねない", () => {
    const archived = archiveSubject(base, "math");
    if (!archived.ok) throw new Error("しまえるはず");
    expect(checkSubjectName(archived.subjects, " 数学 ")).toBe(SUBJECT_NOTES.duplicate);
  });

  it("自分自身の名は重なりとみなさない", () => {
    expect(checkSubjectName(base, "数学", "math")).toBeNull();
  });
});

describe("addSubject", () => {
  it("整えた名で末尾に加える", () => {
    const result = addSubject(base, " 社会 ", "social");
    expect(result).toEqual({ ok: true, subjects: [...base, { id: "social", name: "社会" }] });
  });

  it("並べられる数を超えては加えない", () => {
    expect(addSubject(filled(MAX_SUBJECTS), "新しい科目", "new")).toEqual({ ok: false, note: SUBJECT_NOTES.full });
  });

  it("しまった科目は数に含めない", () => {
    const list = filled(MAX_SUBJECTS).map((s, i) => (i === 0 ? { ...s, archived: true } : s));
    expect(addSubject(list, "新しい科目", "new").ok).toBe(true);
  });

  it("元の一覧は変えない", () => {
    const before = structuredClone(base);
    addSubject(base, "社会", "social");
    expect(base).toEqual(before);
  });
});

describe("renameSubject", () => {
  it("名前だけを改める", () => {
    const result = renameSubject(base, "science", "物理");
    if (!result.ok) throw new Error("改められるはず");
    expect(subjectName(result.subjects, "science")).toBe("物理");
    expect(result.subjects).toHaveLength(base.length);
  });

  it("ほかの科目と同じ名にはしない", () => {
    expect(renameSubject(base, "science", "英語")).toEqual({ ok: false, note: SUBJECT_NOTES.duplicate });
  });

  it("見当たらない科目は改めない", () => {
    expect(renameSubject(base, "none", "物理")).toEqual({ ok: false, note: SUBJECT_NOTES.missing });
  });
});

describe("archiveSubject / restoreSubject", () => {
  it("しまっても一覧には残り、名前も引ける", () => {
    const result = archiveSubject(base, "english");
    if (!result.ok) throw new Error("しまえるはず");
    expect(result.subjects).toHaveLength(base.length);
    expect(activeSubjects(result.subjects).map((s) => s.id)).toEqual(["math", "japanese", "science"]);
    expect(subjectName(result.subjects, "english")).toBe("英語");
  });

  it("戻すと、しまう前と同じ形になる", () => {
    const archived = archiveSubject(base, "english");
    if (!archived.ok) throw new Error("しまえるはず");
    expect(restoreSubject(archived.subjects, "english")).toEqual({ ok: true, subjects: base });
  });

  it("並べられる数がいっぱいなら戻さない", () => {
    const list = [...filled(MAX_SUBJECTS), { id: "old", name: "古い科目", archived: true }];
    expect(restoreSubject(list, "old")).toEqual({ ok: false, note: SUBJECT_NOTES.full });
  });
});

describe("subjectName", () => {
  it("科目なし・見当たらない科目は「科目なし」", () => {
    expect(subjectName(base, null)).toBe(NO_SUBJECT_LABEL);
    expect(subjectName(base, "removed")).toBe(NO_SUBJECT_LABEL);
  });
});

describe("isSubjectList", () => {
  it("科目の一覧の形だけを受け取る", () => {
    expect(isSubjectList(base)).toBe(true);
    expect(isSubjectList([{ id: "a", name: "A", archived: true }])).toBe(true);
    expect(isSubjectList([])).toBe(true);
    expect(isSubjectList(null)).toBe(false);
    expect(isSubjectList([{ id: "a" }])).toBe(false);
    expect(isSubjectList([{ id: "a", name: "A", archived: "yes" }])).toBe(false);
  });
});
