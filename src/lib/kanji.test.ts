import { describe, expect, it } from "vitest";
import { formatChapter, formatDecemberDay, formatMinutes, toKanjiNumber } from "./kanji";

describe("toKanjiNumber", () => {
  it.each([
    [0, "〇"],
    [1, "一"],
    [10, "十"],
    [11, "十一"],
    [20, "二十"],
    [24, "二十四"],
    [31, "三十一"],
    [99, "九十九"],
  ])("%i → %s", (n, expected) => {
    expect(toKanjiNumber(n)).toBe(expected);
  });
});

describe("暦と章の表記", () => {
  it("十二月の日付", () => {
    expect(formatDecemberDay(1)).toBe("十二月一日");
    expect(formatDecemberDay(31)).toBe("十二月三十一日");
  });

  it("章", () => {
    expect(formatChapter(2)).toBe("第二章");
  });
});

describe("formatMinutes", () => {
  it.each([
    [0, "0分"],
    [35, "35分"],
    [60, "1時間"],
    [80, "1時間20分"],
    [1200, "20時間"],
  ])("%i 分 → %s", (minutes, expected) => {
    expect(formatMinutes(minutes)).toBe(expected);
  });
});
