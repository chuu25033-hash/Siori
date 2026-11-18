"use client";

import { useState } from "react";
import { ModeSelector } from "@/components/timer/ModeSelector";
import { StartButton } from "@/components/timer/StartButton";
import { SubjectSelector } from "@/components/timer/SubjectSelector";
import { MOCK_PROGRESS } from "@/data/mock";
import { formatInWorldDate } from "@/lib/kanji";
import type { TimerMode } from "@/types";

// Phase 1 は見た目のみ。計測は Phase 2 でタイムスタンプ基準の状態機械に置き換える
const DISPLAY: Record<TimerMode, { time: string; phase: string }> = {
  ritsudo: { time: "25:00", phase: "集中" },
  mukyu: { time: "00:00", phase: "計測" },
};

export function FocusTimer() {
  const [mode, setMode] = useState<TimerMode>("ritsudo");
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const display = DISPLAY[mode];

  return (
    <section aria-label="集中タイマー" className="flex flex-col items-center gap-[clamp(1rem,3.6vh,2.25rem)]">
      <ModeSelector value={mode} onChange={setMode} />

      <div className="flex flex-col items-center gap-[clamp(0.5rem,1.6vh,1rem)]">
        <span className="pl-[0.5em] font-serif text-xs tracking-[0.5em] text-ink/60 dark:text-kinari/60">
          {display.phase}
        </span>
        <time className="timer-glow pl-[0.15em] font-timer text-[clamp(3.75rem,min(12vw,15vh),8.5rem)] leading-none font-extralight tracking-[0.15em] tabular-nums">
          {display.time}
        </time>
        {/* 置き時計に添えた暦 */}
        <span className="flex items-center gap-3 font-serif text-xs tracking-[0.35em] text-ink/60 dark:text-kinari/60">
          <span aria-hidden className="h-px w-8 bg-current opacity-40" />
          <span className="pl-[0.35em]">{formatInWorldDate(MOCK_PROGRESS.inWorldDate)}</span>
          <span aria-hidden className="h-px w-8 bg-current opacity-40" />
        </span>
      </div>

      <SubjectSelector value={subjectId} onChange={setSubjectId} />
      <StartButton label="始める" />
    </section>
  );
}
