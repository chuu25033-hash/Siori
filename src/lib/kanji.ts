const DIGITS = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

/** 1〜99 を「二十一」のような漢数字にする（暦の表示用）。 */
export function toKanjiNumber(n: number): string {
  if (n < 10) return DIGITS[n];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${tens === 1 ? "" : DIGITS[tens]}十${ones === 0 ? "" : DIGITS[ones]}`;
}

export function formatInWorldDate(date: { month: number; day: number }): string {
  return `${toKanjiNumber(date.month)}月${toKanjiNumber(date.day)}日`;
}
