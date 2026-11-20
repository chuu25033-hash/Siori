"use client";

import { useState } from "react";
import { SceneryCanvas } from "@/components/canvas/SceneryCanvas";
import { cn } from "@/lib/cn";
import type { ChapterId } from "@/types";

const CHAPTERS: ChapterId[] = [1, 2, 3, 4, 5];

type ChipProps = { active: boolean; onClick: () => void; children: React.ReactNode };

function Chip({ active, onClick, children }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-sm border px-2 py-1 text-xs tracking-widest transition-colors",
        active ? "border-matcha bg-matcha text-washi" : "border-ink/20 hover:border-matcha/60",
      )}
    >
      {children}
    </button>
  );
}

export function ScenePreview() {
  const [chapter, setChapter] = useState<ChapterId>(1);
  const [night, setNight] = useState(true);
  const [powerSaving, setPowerSaving] = useState(false);
  const [showTimer, setShowTimer] = useState(true);

  return (
    <main className="relative min-h-dvh">
      <SceneryCanvas chapter={chapter} isNight={night} isPowerSaving={powerSaving} />

      {showTimer && (
        <div className="flex min-h-dvh items-center justify-center">
          <span className="timer-glow font-timer text-8xl font-extralight tracking-[0.15em] text-kinari tabular-nums">
            25:00
          </span>
        </div>
      )}

      <div className="fixed top-4 right-4 z-10 flex w-72 flex-col gap-3 rounded-sm bg-washi/90 p-4 font-sans text-ink shadow-sm backdrop-blur">
        <p className="font-serif text-sm tracking-[0.2em]">風景プレビュー</p>
        <div className="flex flex-wrap gap-1">
          {CHAPTERS.map((c) => (
            <Chip key={c} active={chapter === c} onClick={() => setChapter(c)}>
              第{c}章
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          <Chip active={night} onClick={() => setNight(true)}>
            夜の窓辺
          </Chip>
          <Chip active={!night} onClick={() => setNight(false)}>
            薄明の窓辺
          </Chip>
          <Chip active={powerSaving} onClick={() => setPowerSaving((v) => !v)}>
            省電力
          </Chip>
          <Chip active={showTimer} onClick={() => setShowTimer((v) => !v)}>
            タイマー見本
          </Chip>
        </div>
      </div>
    </main>
  );
}
