"use client";

import { useState } from "react";
import { LogList } from "@/components/study-book/LogList";
import { RealCalendar } from "@/components/study-book/RealCalendar";
import { SubjectBalance } from "@/components/study-book/SubjectBalance";
import { SubjectEditor } from "@/components/study-book/SubjectEditor";
import { SyncAccount } from "@/components/study-book/SyncAccount";
import { Paper } from "@/components/ui/Paper";
import {
  minutesByDate,
  minutesBySubject,
  reflectionsNewestFirst,
  studyDayCount,
  totalMinutes,
} from "@/features/study/summarize";
import { useToday } from "@/hooks/useToday";
import { formatMinutes } from "@/lib/kanji";
import { useGame } from "@/stores/GameProvider";
import { useSubjects } from "@/stores/SubjectsProvider";
import type { DateKey } from "@/types";

const RECENT_REFLECTIONS = 6;

/** 書斎：現実の実日付で、積み重ね・科目のバランス・残した一言を振り返る */
export function StudyBook() {
  const { ready, state } = useGame();
  const { ready: subjectsReady, subjects } = useSubjects();
  const today = useToday();
  const [selected, setSelected] = useState<DateKey | null>(null);

  if (!ready || !subjectsReady || !today) return null;

  const logs = state.studyLogs;
  const day = selected ?? today;
  const month = today.slice(0, 7);
  const monthLogs = logs.filter((log) => log.date.startsWith(month));
  const dayLogs = logs.filter((log) => log.date === day).sort((a, b) => a.startedAt.localeCompare(b.startedAt));

  const summary = [
    { label: "今月の積み重ね", value: formatMinutes(totalMinutes(monthLogs)) },
    { label: "これまでの積み重ね", value: formatMinutes(totalMinutes(logs)) },
    { label: "机に向かった日", value: `${studyDayCount(logs)}日` },
    { label: "これまでに灯った灯", value: `${state.totalLampsEarned}` },
  ];

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-[1.1fr_1fr]">
      <p className="font-serif text-xs leading-loose tracking-[0.15em] text-ink/60 lg:col-span-2 dark:text-kinari/60">
        ここに記すのは、どれだけ分かったかではなく、あなたが机に向かった時間です。
      </p>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-2">
        {summary.map((s) => (
          <Paper key={s.label} className="flex flex-col gap-2 p-4">
            <dt className="font-serif text-[0.7rem] tracking-[0.2em] text-ink/55 dark:text-kinari/55">{s.label}</dt>
            <dd className="font-mono text-lg tabular-nums">{s.value}</dd>
          </Paper>
        ))}
      </dl>

      <Paper className="p-6">
        <h2 className="mb-4 font-serif text-sm tracking-[0.3em]">暦</h2>
        <RealCalendar today={today} minutesByDate={minutesByDate(logs)} selected={day} onSelect={setSelected} />
      </Paper>

      <Paper className="p-6">
        <h2 className="mb-4 font-serif text-sm tracking-[0.3em]">
          {Number(day.slice(5, 7))}月{Number(day.slice(8))}日の記録
        </h2>
        <LogList logs={dayLogs} subjects={subjects} empty="この日は、机に向かわなかったようです。そんな日もあります。" />
      </Paper>

      <Paper className="p-6">
        <h2 className="mb-1 font-serif text-sm tracking-[0.3em]">科目のかたち</h2>
        <p className="mb-4 font-sans text-[0.7rem] tracking-[0.15em] text-ink/50 dark:text-kinari/50">これまでの学習時間</p>
        <SubjectBalance minutesBySubject={minutesBySubject(logs)} subjects={subjects} />
      </Paper>

      <Paper className="p-6">
        <h2 className="mb-1 font-serif text-sm tracking-[0.3em]">科目の整え</h2>
        <p className="mb-4 font-sans text-[0.7rem] tracking-[0.15em] text-ink/50 dark:text-kinari/50">
          窓辺で選ぶ科目。しまっても、これまでの記録は残ります
        </p>
        <SubjectEditor />
      </Paper>

      <Paper className="p-6">
        <h2 className="mb-4 font-serif text-sm tracking-[0.3em]">記録の同期</h2>
        <SyncAccount />
      </Paper>

      <Paper className="p-6">
        <h2 className="mb-4 font-serif text-sm tracking-[0.3em]">残した一言</h2>
        <LogList
          subjects={subjects}
          logs={reflectionsNewestFirst(logs).slice(0, RECENT_REFLECTIONS)}
          empty="計測の終わりに、立ち止まって考えたことを一言残せます。"
          showDate
        />
      </Paper>
    </div>
  );
}
