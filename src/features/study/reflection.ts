import { MAX_REFLECTION_LENGTH } from "@/data/balance";

// 改行（\n）以外の制御文字。タブも一言には要らないので除く。ゼロ幅や方向制御の書式文字も見えない混入になるので除く
const CONTROL_CHARS = /[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;
// 空行が二つ以上続くと書斎の一覧が間延びするので、一つの空行に詰める
const EXTRA_BLANK_LINES = /\n{3,}/g;

/**
 * 一言メモを保存・送信できる形に整える（CLAUDE.md §5.8）。何も残らなければ undefined。
 * 長さはコードポイントで数える（DB の char_length と揃え、絵文字の途中で切らないため）。
 */
export function sanitizeReflection(input: string): string | undefined {
  const cleaned = input
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(CONTROL_CHARS, "")
    .replace(EXTRA_BLANK_LINES, "\n\n")
    .trim();
  if (!cleaned) return undefined;
  const chars = Array.from(cleaned);
  return chars.length > MAX_REFLECTION_LENGTH ? chars.slice(0, MAX_REFLECTION_LENGTH).join("").trimEnd() : cleaned;
}

/** 入力欄に添える残りの文字数（コードポイント単位） */
export function reflectionLength(input: string): number {
  return Array.from(input).length;
}
