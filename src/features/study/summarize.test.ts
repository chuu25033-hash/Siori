import { describe, expect, it } from "vitest";
import { DEFAULT_SUBJECTS } from "@/data/subjects";
import { addDays } from "@/lib/date";
import { makeLog } from "@/test/fixtures";
import {
  getResonanceSubjectId,
  minutesByDate,
  minutesBySubject,
  reflectionsNewestFirst,
  studyDayCount,
  totalMinutes,
} from "./summarize";

const logs = [
  makeLog({ date: "2026-12-01", subjectId: "math", minutes: 25, endedAt: "2026-12-01T10:00:00Z" }),
  makeLog({ date: "2026-12-01", subjectId: "english", minutes: 10, endedAt: "2026-12-01T12:00:00Z", reflection: "時制" }),
  makeLog({ date: "2026-12-03", subjectId: null, minutes: 40, endedAt: "2026-12-03T09:00:00Z", reflection: "  " }),
  makeLog({ date: "2026-12-03", subjectId: "math", minutes: 5, endedAt: "2026-12-03T20:00:00Z", reflection: "証明" }),
];

describe("学習記録の集計", () => {
  it("合計の分数", () => {
    expect(totalMinutes(logs)).toBe(80);
    expect(totalMinutes([])).toBe(0);
  });

  it("実日付ごとの分数", () => {
    expect(Object.fromEntries(minutesByDate(logs))).toEqual({ "2026-12-01": 35, "2026-12-03": 45 });
  });

  it("机に向かった日数（同じ日は一日と数える）", () => {
    expect(studyDayCount(logs)).toBe(2);
  });

  it("科目ごとの分数（科目なしは null）", () => {
    const map = minutesBySubject(logs);
    expect(map.get("math")).toBe(30);
    expect(map.get("english")).toBe(10);
    expect(map.get(null)).toBe(40);
  });

  it("一言は新しい順に並べ、空白だけのものは除く", () => {
    expect(reflectionsNewestFirst(logs).map((l) => l.reflection)).toEqual(["証明", "時制"]);
  });
});

describe("getResonanceSubjectId", () => {
  it("科目がなければ null", () => {
    expect(getResonanceSubjectId([], "2026-12-01")).toBeNull();
  });

  it("科目の数だけの日を巡ると、すべての科目に一度ずつ光が当たる", () => {
    const ids = DEFAULT_SUBJECTS.map((_, i) => getResonanceSubjectId(DEFAULT_SUBJECTS, addDays("2026-12-01", i)));
    expect(new Set(ids).size).toBe(DEFAULT_SUBJECTS.length);
  });

  it("年をまたいでも日替わりが途切れない", () => {
    expect(getResonanceSubjectId(DEFAULT_SUBJECTS, "2026-12-31")).not.toBe(
      getResonanceSubjectId(DEFAULT_SUBJECTS, "2027-01-01"),
    );
  });

  it("夏時間のある地域でも、日替わりが一日飛んだり重なったりしない", () => {
    // 一年ぶん、前日と違う科目になり続けることを確かめる
    let prev = getResonanceSubjectId(DEFAULT_SUBJECTS, "2026-01-01");
    for (let i = 1; i < 366; i += 1) {
      const cur = getResonanceSubjectId(DEFAULT_SUBJECTS, addDays("2026-01-01", i));
      expect(cur).not.toBe(prev);
      prev = cur;
    }
  });
});
