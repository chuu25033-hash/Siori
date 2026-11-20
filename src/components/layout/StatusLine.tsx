"use client";

import { formatChapter, formatDecemberDay } from "@/lib/kanji";
import { useGame } from "@/stores/GameProvider";

// 章・十二月の日付・灯の残高。数字は強調せず、文の一部として添える
export function StatusLine() {
  const { ready, state } = useGame();

  return (
    <p className="h-4 font-serif text-xs tracking-[0.15em] text-ink/60 dark:text-kinari/60">
      {ready && (
        <>
          {formatChapter(state.chapter)}・{formatDecemberDay(state.worldDay)}
          <span className="mx-2 opacity-50">・</span>灯{" "}
          <span className="font-mono tabular-nums">{state.lamps}</span>
        </>
      )}
    </p>
  );
}
