"use client";

import { useEffect, useRef, useState } from "react";
import { LoopModal } from "@/components/window/LoopModal";
import { LAMP_COST_PER_DAY } from "@/data/balance";
import { DAY_TURN_DIM_MS, DAY_TURN_RISE_MS, SCENE_NOTE_VISIBLE_MS } from "@/data/scenery";
import { sceneNoteFor } from "@/data/sceneNotes";
import { cn } from "@/lib/cn";
import { formatChapter, formatDecemberDay } from "@/lib/kanji";
import { useGame } from "@/stores/GameProvider";
import type { ChapterId } from "@/types";

type Turn = "idle" | "dim" | "rise";

const ARCHIVE_NOTICE = "新しい記録が、蔵に届いています。";

/**
 * 置き時計に添えた十二月の暦と、「灯をともして翌日へ」（CLAUDE.md §4.3〜4.4）。
 * 押すと画面が静かに暮れて明け、その間に日付が変わる。
 */
export function WorldCalendar() {
  const { ready, state, advanceDay } = useGame();
  const [turn, setTurn] = useState<Turn>("idle");
  const [note, setNote] = useState<{ text: string; key: number } | null>(null);
  const [loopChapter, setLoopChapter] = useState<ChapterId | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const enough = state.lamps >= LAMP_COST_PER_DAY;

  const turnPage = () => {
    if (!enough || turn !== "idle") return;
    setNote(null);
    setTurn("dim");
    later(() => {
      const outcome = advanceDay();
      setTurn("rise");
      later(() => setTurn("idle"), DAY_TURN_RISE_MS);
      if (!outcome) return;
      if (outcome.looped) setLoopChapter(outcome.chapter);
      const key = Date.now();
      setNote({ text: outcome.archiveId ? ARCHIVE_NOTICE : sceneNoteFor(outcome.chapter, outcome.day), key });
      later(() => setNote((n) => (n?.key === key ? null : n)), SCENE_NOTE_VISIBLE_MS + DAY_TURN_RISE_MS);
    }, DAY_TURN_DIM_MS);
  };

  return (
    <>
      <div className="flex flex-col items-center gap-3">
        <p
          aria-live="polite"
          className="flex h-4 items-center gap-3 font-serif text-xs tracking-[0.35em] text-kinari/70"
        >
          <span aria-hidden className="h-px w-8 bg-current opacity-40" />
          <span className="pl-[0.35em]">
            {ready ? `${formatChapter(state.chapter)}・${formatDecemberDay(state.worldDay)}` : ""}
          </span>
          <span aria-hidden className="h-px w-8 bg-current opacity-40" />
        </p>

        <div className="peripheral flex h-9 flex-col items-center justify-center">
          {ready && (
            <button
              type="button"
              onClick={turnPage}
              disabled={!enough || turn !== "idle"}
              title={enough ? undefined : `灯が、もう少し要るようです（あと${LAMP_COST_PER_DAY - state.lamps}灯）`}
              className={cn(
                "group flex items-center gap-2 rounded-full px-4 py-1.5 font-serif text-xs tracking-[0.2em] transition-colors duration-500",
                "focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-current",
                enough
                  ? "text-kohaku/90 hover:bg-kohaku/10 hover:text-kohaku"
                  : "cursor-default text-kinari/35",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "size-1.5 rounded-full transition-shadow duration-700",
                  enough ? "bg-kohaku shadow-[0_0_8px_var(--color-kohaku)]" : "bg-current",
                )}
              />
              灯をともして翌日へ
              <span className="text-[0.65rem] tracking-[0.1em] opacity-70">（消費：{LAMP_COST_PER_DAY}灯）</span>
            </button>
          )}
        </div>

        {/* 情景・お知らせ。高さを確保しておき、出入りで時計が動かないようにする */}
        <p className="h-5 text-center font-serif text-xs tracking-[0.2em] text-kinari/75" aria-live="polite">
          {note && (
            <span key={note.key} className="drift-in inline-block">
              {note.text}
            </span>
          )}
        </p>
      </div>

      {/* 一日の移ろい：静かに暮れて、明ける */}
      <div
        aria-hidden
        className={cn("day-turn fixed inset-0 z-40", turn === "dim" ? "opacity-100" : "pointer-events-none opacity-0")}
      />

      {loopChapter && <LoopModal chapter={loopChapter} onClose={() => setLoopChapter(null)} />}
    </>
  );
}
