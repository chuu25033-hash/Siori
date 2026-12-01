import { subjectName } from "@/features/subjects/subjects";
import { formatMinutes } from "@/lib/kanji";
import type { Subject } from "@/types";

type SubjectBalanceProps = {
  minutesBySubject: Map<string | null, number>;
  /** しまった科目も含む一覧（過去の記録の名前を引くため） */
  subjects: readonly Subject[];
};

/** 科目ごとの学習時間。単色の横棒に、値を文字で併記する */
export function SubjectBalance({ minutesBySubject, subjects }: SubjectBalanceProps) {
  const rows = [...minutesBySubject.entries()].sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...rows.map(([, m]) => m));

  if (rows.length === 0) {
    return <p className="font-serif text-xs tracking-[0.15em] text-ink/50 dark:text-kinari/50">まだ、何も記されていません。</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {rows.map(([id, minutes]) => {
        const name = subjectName(subjects, id);
        return (
          <li key={id ?? "none"} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-3" title={`${name}・${formatMinutes(minutes)}`}>
            <span className="truncate font-sans text-xs tracking-[0.15em]">{name}</span>
            <span className="h-2 rounded-r-sm bg-ink/5 dark:bg-kinari/5">
              <span className="block h-full rounded-r-sm bg-matcha/75" style={{ width: `${(minutes / max) * 100}%` }} />
            </span>
            <span className="font-mono text-xs text-ink/65 tabular-nums dark:text-kinari/65">{formatMinutes(minutes)}</span>
          </li>
        );
      })}
    </ul>
  );
}
