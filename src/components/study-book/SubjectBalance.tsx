import { subjectName } from "@/data/subjects";
import { formatMinutes } from "@/lib/kanji";

type SubjectBalanceProps = {
  minutesBySubject: Map<string | null, number>;
};

/** 科目ごとの学習時間。単色の横棒に、値を文字で併記する */
export function SubjectBalance({ minutesBySubject }: SubjectBalanceProps) {
  const rows = [...minutesBySubject.entries()].sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...rows.map(([, m]) => m));

  if (rows.length === 0) {
    return <p className="font-serif text-xs tracking-[0.15em] text-ink/50 dark:text-kinari/50">まだ、何も記されていません。</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {rows.map(([id, minutes]) => (
        <li key={id ?? "none"} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-3" title={`${subjectName(id)}・${formatMinutes(minutes)}`}>
          <span className="font-sans text-xs tracking-[0.15em]">{subjectName(id)}</span>
          <span className="h-2 rounded-r-sm bg-ink/5 dark:bg-kinari/5">
            <span className="block h-full rounded-r-sm bg-matcha/75" style={{ width: `${(minutes / max) * 100}%` }} />
          </span>
          <span className="font-mono text-xs text-ink/65 tabular-nums dark:text-kinari/65">{formatMinutes(minutes)}</span>
        </li>
      ))}
    </ul>
  );
}
