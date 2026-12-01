import { describe, expect, it } from "vitest";
import { RITSUDO, RITSUDO_COMPLETE_BONUS } from "@/data/balance";
import { calcLamps } from "./calcLamps";

describe("calcLamps", () => {
  it("費やした分数がそのまま灯になる", () => {
    expect(calcLamps(12, false, false)).toEqual({ base: 12, resonance: 0, completion: 0, total: 12 });
  });

  it("律動を最後まで務めると完走ぶんが加わる", () => {
    const result = calcLamps(RITSUDO.focusMinutes, false, true);
    expect(result.completion).toBe(RITSUDO_COMPLETE_BONUS);
    expect(result.total).toBe(RITSUDO.focusMinutes + RITSUDO_COMPLETE_BONUS);
  });

  it("共鳴は ×1.2 で、増えたぶんを内訳に分ける", () => {
    expect(calcLamps(25, true, false)).toEqual({ base: 25, resonance: 5, completion: 0, total: 30 });
  });

  it("共鳴の端数は切り捨てる", () => {
    // 7 × 1.2 = 8.4
    expect(calcLamps(7, true, false)).toEqual({ base: 7, resonance: 1, completion: 0, total: 8 });
  });

  it("共鳴の分数が5の倍数なら、浮動小数の誤差で1灯欠けない", () => {
    for (let minutes = 5; minutes <= 180; minutes += 5) {
      expect(calcLamps(minutes, true, false).total).toBe((minutes / 5) * 6);
    }
  });

  it("内訳の合計は total と一致する", () => {
    for (let minutes = 0; minutes <= 180; minutes += 1) {
      for (const resonance of [true, false]) {
        const r = calcLamps(minutes, resonance, true);
        expect(r.base + r.resonance + r.completion).toBe(r.total);
        expect(r.resonance).toBeGreaterThanOrEqual(0);
      }
    }
  });
});
