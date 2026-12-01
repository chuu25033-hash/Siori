import { describe, expect, it } from "vitest";
import { fromStudyLogRow, toStudyLogRow } from "@/lib/repositories/studyLogRow";
import { makeLog } from "@/test/fixtures";

const USER = "00000000-0000-0000-0000-000000000001";

describe("toStudyLogRow / fromStudyLogRow", () => {
  it("行に変えて戻すと、元の記録と同じになる", () => {
    const log = makeLog({ reflection: "分からないまま眺めていた。" });
    expect(fromStudyLogRow(toStudyLogRow(log, USER))).toEqual(log);
  });

  it("一言がない記録は reflection を null で送り、戻すと項目ごとない", () => {
    const log = makeLog();
    const row = toStudyLogRow(log, USER);
    expect(row.reflection).toBeNull();
    expect(fromStudyLogRow(row)).toEqual(log);
    expect(fromStudyLogRow(row)).not.toHaveProperty("reflection");
  });

  it("空白だけの一言は送らない", () => {
    expect(toStudyLogRow(makeLog({ reflection: "   " }), USER).reflection).toBeNull();
  });

  it("DB の時刻表記（+00:00）を Z 形式に揃える", () => {
    const row = { ...toStudyLogRow(makeLog(), USER), started_at: "2026-12-01T10:00:00+00:00" };
    expect(fromStudyLogRow(row)?.startedAt).toBe("2026-12-01T10:00:00.000Z");
  });

  it("形の合わない行は受け取らない", () => {
    const row = toStudyLogRow(makeLog(), USER);
    expect(fromStudyLogRow(null)).toBeNull();
    expect(fromStudyLogRow({ ...row, mode: "other" })).toBeNull();
    expect(fromStudyLogRow({ ...row, minutes: "25" })).toBeNull();
    expect(fromStudyLogRow({ ...row, date: "12/01" })).toBeNull();
    expect(fromStudyLogRow({ ...row, started_at: "not a date" })).toBeNull();
  });
});
