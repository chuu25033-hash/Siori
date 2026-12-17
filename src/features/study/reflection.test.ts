import { describe, expect, it } from "vitest";
import { MAX_REFLECTION_LENGTH } from "@/data/balance";
import { reflectionLength, sanitizeReflection } from "@/features/study/reflection";

describe("sanitizeReflection", () => {
  it("前後の空白を除く", () => {
    expect(sanitizeReflection("  雪を眺めた。 \n")).toBe("雪を眺めた。");
  });

  it("空白や制御文字だけなら残さない", () => {
    expect(sanitizeReflection("")).toBeUndefined();
    expect(sanitizeReflection(" \n\t ")).toBeUndefined();
    expect(sanitizeReflection("\u200B\u0007")).toBeUndefined();
  });

  it("改行は残し、それ以外の制御文字・見えない書式文字は除く", () => {
    expect(sanitizeReflection("一行目\n二行目")).toBe("一行目\n二行目");
    expect(sanitizeReflection("ab\u0000c\u0008d\u202Ee\u200Bf\tg")).toBe("abcdefg");
  });

  it("改行コードを \\n に揃え、続く空行を一つに詰める", () => {
    expect(sanitizeReflection("a\r\nb\rc")).toBe("a\nb\nc");
    expect(sanitizeReflection("a\n\n\n\n\nb")).toBe("a\n\nb");
  });

  it("NFC に正規化する（濁点の結合文字を一文字にする）", () => {
    expect(sanitizeReflection("か\u3099")).toBe("が");
  });

  it("上限の文字数で切る", () => {
    const long = "灯".repeat(MAX_REFLECTION_LENGTH + 20);
    expect(sanitizeReflection(long)).toBe("灯".repeat(MAX_REFLECTION_LENGTH));
  });

  it("文字数はコードポイントで数え、絵文字（サロゲートペア）の途中で切らない", () => {
    const emoji = "\u{1F56F}";
    const result = sanitizeReflection(emoji.repeat(MAX_REFLECTION_LENGTH + 1));
    expect(result).toBe(emoji.repeat(MAX_REFLECTION_LENGTH));
    expect(reflectionLength(result ?? "")).toBe(MAX_REFLECTION_LENGTH);
  });

  it("HTML のような文字列はそのまま文字として残す（表示は React がエスケープする）", () => {
    expect(sanitizeReflection("<script>alert(1)</script>")).toBe("<script>alert(1)</script>");
  });
});
