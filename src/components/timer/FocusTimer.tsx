"use client";

import { useEffect, useState } from "react";
import { ModeSelector } from "@/components/timer/ModeSelector";
import { StartButton } from "@/components/timer/StartButton";
import { SubjectSelector } from "@/components/timer/SubjectSelector";
import { TimerControls } from "@/components/timer/TimerControls";
import { WorldCalendar } from "@/components/window/WorldCalendar";
import { RITSUDO } from "@/data/balance";
import { DEFAULT_SUBJECTS, subjectName } from "@/data/subjects";
import { getResonanceSubjectId } from "@/features/study/summarize";
import { displaySeconds, formatClock, type ActiveTimer } from "@/features/timer/timer";
import { useToday } from "@/hooks/useToday";
import { useTimer } from "@/stores/TimerProvider";
import type { TimerMode } from "@/types";

const IDLE_CLOCK: Record<TimerMode, string> = {
  ritsudo: formatClock(RITSUDO.focusMinutes * 60),
  mukyu: formatClock(0),
};

function phaseLabel(timer: ActiveTimer | null, mode: TimerMode): string {
  if (!timer) return mode === "ritsudo" ? "律動" : "無窮";
  if (timer.pausedAt !== null) return "一息ついています";
  if (timer.phase === "break") return "休憩";
  if (timer.phase === "longBreak") return "長い休憩";
  return timer.subjectId ? subjectName(timer.subjectId) : "集中";
}

export function FocusTimer() {
  const { timer, now, start, pause, resume } = useTimer();
  const today = useToday();
  const [mode, setMode] = useState<TimerMode>("ritsudo");
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const resonanceId = today ? getResonanceSubjectId(DEFAULT_SUBJECTS, today) : null;

  const begin = () => start(mode, subjectId, subjectId !== null && subjectId === resonanceId);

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
          {phaseLabel(timer, mode)}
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
          <div className="peripheral">
            <SubjectSelector
              subjects={DEFAULT_SUBJECTS}
              resonanceId={resonanceId}
              value={subjectId}
              onChange={setSubjectId}
            />
          </div>
          <StartButton label="始める" onClick={begin} />
        </>
      )}
    </section>
  );
}
