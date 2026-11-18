import { MOCK_PROGRESS } from "@/data/mock";

// 呼び名・滞在日数・灯の残高。数字は強調せず、文の一部として添える
export function StatusLine() {
  return (
    <p className="font-serif text-xs tracking-[0.15em] text-ink/60 dark:text-kinari/60">
      {MOCK_PROGRESS.titleName}
      <span className="mx-2 opacity-50">・</span>
      滞在{MOCK_PROGRESS.stayDay}日目
      <span className="mx-2 opacity-50">・</span>
      灯 <span className="font-mono tabular-nums">{MOCK_PROGRESS.akariBalance}</span>
    </p>
  );
}
