"use client";

import { useState } from "react";
import { ModeSelector } from "@/components/timer/ModeSelector";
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
    <section aria-label="集中タイマー" className="flex flex-col items-center gap-10">
      <ModeSelector value={mode} onChange={setMode} />

      <div className="flex flex-col items-center gap-3">
        <span className="font-serif text-xs tracking-[0.4em] text-ink/50 dark:text-kinari/50">
          {display.phase}
        </span>
        <time className="font-mono text-7xl font-light tabular-nums tracking-wider sm:text-8xl">
          {display.time}
        </time>
        {/* 置き時計に添えた暦 */}
        <span className="font-serif text-xs tracking-[0.3em] text-ink/50 dark:text-kinari/50">
          {formatInWorldDate(MOCK_PROGRESS.inWorldDate)}
        </span>
      </div>

      <SubjectSelector value={subjectId} onChange={setSubjectId} />

      <button
        type="button"
        className="flex size-20 items-center justify-center rounded-full border border-ink/25 font-serif text-sm tracking-[0.3em] transition-colors duration-500 hover:border-matcha hover:text-matcha dark:border-kinari/25"
      >
        始める
      </button>
    </section>
  );
}
