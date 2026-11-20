const DIGITS = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

/** 0〜99 を「二十一」のような漢数字にする（暦の表示用）。 */
export function toKanjiNumber(n: number): string {
  if (n < 10) return DIGITS[n];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${tens === 1 ? "" : DIGITS[tens]}十${ones === 0 ? "" : DIGITS[ones]}`;
}

export function formatDecemberDay(day: number): string {
  return `十二月${toKanjiNumber(day)}日`;
}

export function formatChapter(chapter: number): string {
  return `第${toKanjiNumber(chapter)}章`;
}

/** 分を「1時間20分」「35分」の形にする */
export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}分`;
  return m === 0 ? `${h}時間` : `${h}時間${m}分`;
}
