"use client";

import { useEffect, useState } from "react";
import { ModeSelector } from "@/components/timer/ModeSelector";
import { StartButton } from "@/components/timer/StartButton";
import { SubjectSelector } from "@/components/timer/SubjectSelector";
import { TimerControls } from "@/components/timer/TimerControls";
import { WorldCalendar } from "@/components/window/WorldCalendar";
import { RITSUDO } from "@/data/balance";
import { getResonanceSubjectId } from "@/features/study/summarize";
import { subjectName } from "@/features/subjects/subjects";
import { displaySeconds, formatClock, type ActiveTimer } from "@/features/timer/timer";
import { useToday } from "@/hooks/useToday";
import { useSubjects } from "@/stores/SubjectsProvider";
import { useTimer } from "@/stores/TimerProvider";
import type { Subject, TimerMode } from "@/types";

const IDLE_CLOCK: Record<TimerMode, string> = {
  ritsudo: formatClock(RITSUDO.focusMinutes * 60),
  mukyu: formatClock(0),
};

function phaseLabel(timer: ActiveTimer | null, mode: TimerMode, subjects: readonly Subject[]): string {
  if (!timer) return mode === "ritsudo" ? "律動" : "無窮";
  if (timer.pausedAt !== null) return "一息ついています";
  if (timer.phase === "break") return "休憩";
  if (timer.phase === "longBreak") return "長い休憩";
  return timer.subjectId ? subjectName(subjects, timer.subjectId) : "集中";
}

export function FocusTimer() {
  const { timer, now, start, pause, resume } = useTimer();
  const { ready: subjectsReady, subjects, active } = useSubjects();
  const today = useToday();
  const [mode, setMode] = useState<TimerMode>("ritsudo");
  const [subjectId, setSubjectId] = useState<string | null>(null);
  // しまった科目は共鳴の対象から外す。復元前に既定の科目で光を当てると、復元後に移ってしまう
  const resonanceId = today && subjectsReady ? getResonanceSubjectId(active, today) : null;
  // 書斎で選んでいた科目をしまってから戻ってきた場合は、科目なしとして扱う
  const chosenId = active.some((s) => s.id === subjectId) ? subjectId : null;

  const begin = () => start(mode, chosenId, chosenId !== null && chosenId === resonanceId);

  // Space で始める／一息つく／続ける（入力欄やボタンにフォーカスがあるときは邪魔しない）
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat) return;
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, button, a, [role=dialog]")) return;
      e.preventDefault();
      if (!timer) begin();
      else if (timer.phase === "focus") (timer.pausedAt === null ? pause : resume)();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const clock = timer ? formatClock(displaySeconds(timer, now)) : IDLE_CLOCK[mode];

  return (
    <section aria-label="集中タイマー" className="flex flex-col items-center gap-[clamp(1rem,3.2vh,2rem)]">
      <div className="peripheral h-10">{!timer && <ModeSelector value={mode} onChange={setMode} />}</div>

      <div className="flex flex-col items-center gap-[clamp(0.5rem,1.6vh,1rem)]">
        <span className="pl-[0.5em] font-serif text-xs tracking-[0.5em] text-kinari/65">
          {phaseLabel(timer, mode, subjects)}
        </span>
        <time className="timer-glow pl-[0.15em] font-timer text-[clamp(3.75rem,min(12vw,15vh),8.5rem)] leading-none font-extralight tracking-[0.15em] text-kinari tabular-nums">
          {clock}
        </time>
        <WorldCalendar />
      </div>

      {timer ? (
        <TimerControls />
      ) : (
        <>
          <div className="peripheral min-h-8">
            {subjectsReady && (
              <SubjectSelector subjects={active} resonanceId={resonanceId} value={chosenId} onChange={setSubjectId} />
            )}
          </div>
          <StartButton label="始める" onClick={begin} />
        </>
      )}
    </section>
  );
}
