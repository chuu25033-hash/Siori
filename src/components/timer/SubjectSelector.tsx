"use client";

import { cn } from "@/lib/cn";
import type { Subject } from "@/types";

type SubjectSelectorProps = {
  subjects: readonly Subject[];
  /** 今日の共鳴科目 */
  resonanceId: string | null;
  value: string | null;
  onChange: (subjectId: string | null) => void;
};

/** 科目を選ぶ、すりガラスのピル。今日の共鳴科目には琥珀色の小さな灯を添える */
export function SubjectSelector({ subjects, resonanceId, value, onChange }: SubjectSelectorProps) {
  return (
    <div role="radiogroup" aria-label="科目" className="flex flex-wrap items-center justify-center gap-2.5">
      {subjects.map((subject) => {
        const active = value === subject.id;
        const resonance = subject.id === resonanceId;
        return (
          <button
            key={subject.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(active ? null : subject.id)}
            title={resonance ? "今日の共鳴科目（灯が一・二倍に）" : undefined}
            className={cn(
              "glass flex items-center gap-2 rounded-full border-washi/20 bg-washi/8 px-4 py-1.5 pointer-coarse:min-h-11 font-sans text-xs tracking-[0.2em] transition-all duration-500",
              "focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-current",
              active
                ? "border-washi/45 bg-washi/18 text-kinari"
                : "text-kinari/60 hover:text-kinari",
            )}
          >
            {subject.name}
            {resonance && (
              <span
                role="img"
                aria-label="今日の共鳴科目"
                className="size-1.5 rounded-full bg-kohaku shadow-[0_0_6px_var(--color-kohaku)]"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
