import { subjectName } from "@/features/subjects/subjects";
import { formatMinutes } from "@/lib/kanji";
import type { StudyLog, Subject } from "@/types";

type LogListProps = {
  logs: StudyLog[];
  /** しまった科目も含む一覧（名前を引くため） */
  subjects: readonly Subject[];
  empty: string;
  /** 日付も添えるか（一覧が複数の日にまたがるとき） */
  showDate?: boolean;
};

const timeOf = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

/** 学習記録と、そのとき残した一言 */
export function LogList({ logs, subjects, empty, showDate = false }: LogListProps) {
  if (logs.length === 0) {
    return <p className="font-serif text-xs tracking-[0.15em] text-ink/50 dark:text-kinari/50">{empty}</p>;
  }

  return (
    <ul className="flex flex-col divide-y divide-ink/8 dark:divide-kinari/8">
      {logs.map((log) => (
        <li key={log.id} className="flex flex-col gap-1.5 py-3 first:pt-0">
          <p className="flex flex-wrap items-baseline gap-x-3 font-sans text-xs tracking-[0.12em] text-ink/60 dark:text-kinari/60">
            {showDate && <span className="font-mono tabular-nums">{log.date.slice(5).replace("-", "/")}</span>}
            <span className="font-mono tabular-nums">{timeOf(log.startedAt)}</span>
            <span>{subjectName(subjects, log.subjectId)}</span>
            <span>{formatMinutes(log.minutes)}</span>
            <span>
              灯 <span className="font-mono tabular-nums">{log.lampsEarned}</span>
            </span>
          </p>
          {log.reflection && (
            <p className="border-l border-matcha/40 pl-3 font-serif text-sm leading-relaxed tracking-[0.06em]">
              {log.reflection}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
