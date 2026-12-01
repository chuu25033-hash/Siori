import { describe, expect, it } from "vitest";
import { addDays, parseDateKey, toDateKey } from "./date";

describe("日付キー", () => {
  it("ローカル日付を YYYY-MM-DD にする", () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });

  it("往復しても同じキーに戻る", () => {
    expect(toDateKey(parseDateKey("2026-12-31"))).toBe("2026-12-31");
  });

  it.each([
    ["2026-12-31", 1, "2027-01-01"],
    ["2027-03-01", -1, "2027-02-28"],
    ["2028-02-28", 1, "2028-02-29"],
    ["2026-12-01", 0, "2026-12-01"],
  ])("%s に %i 日足すと %s", (key, days, expected) => {
    expect(addDays(key, days)).toBe(expected);
  });
});
