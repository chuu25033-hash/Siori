"use client";

import { cn } from "@/lib/cn";
import { useTimer } from "@/stores/TimerProvider";

type PillProps = { onClick: () => void; children: React.ReactNode };

function Pill({ onClick, children }: PillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "glass rounded-full border-washi/20 bg-washi/8 px-6 py-2 pl-[calc(1.5rem+0.3em)] font-serif text-sm tracking-[0.3em] text-kinari/80",
        "transition-colors duration-500 hover:bg-washi/15 hover:text-kinari",
        "focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-current",
      )}
    >
      {children}
    </button>
  );
}

/** 計測中の操作。集中中は一息つく／続ける・終える、休憩中は切り上げる */
export function TimerControls() {
  const { timer, pause, resume, end } = useTimer();
  if (!timer) return null;

  if (timer.phase !== "focus") {
    return (
      <div className="peripheral flex h-[clamp(5.5rem,14vh,7rem)] items-center">
        <Pill onClick={end}>休憩を切り上げる</Pill>
      </div>
    );
  }

  return (
    <div className="peripheral flex h-[clamp(5.5rem,14vh,7rem)] items-center gap-3">
      {timer.pausedAt === null ? <Pill onClick={pause}>一息つく</Pill> : <Pill onClick={resume}>続ける</Pill>}
      <Pill onClick={end}>終える</Pill>
    </div>
  );
}
