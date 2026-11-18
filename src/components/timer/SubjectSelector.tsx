"use client";

import { MOCK_SUBJECTS } from "@/data/mock";
import { cn } from "@/lib/cn";

type SubjectSelectorProps = {
  value: string | null;
  onChange: (subjectId: string | null) => void;
};

/** 科目を選ぶ、すりガラスのピル。共鳴科目には抹茶色の小さな灯を添える */
export function SubjectSelector({ value, onChange }: SubjectSelectorProps) {
  return (
    <div role="radiogroup" aria-label="科目" className="flex flex-wrap items-center justify-center gap-2.5">
      {MOCK_SUBJECTS.map((subject) => {
        const active = value === subject.id;
        return (
          <button
            key={subject.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(active ? null : subject.id)}
            className={cn(
              "glass flex items-center gap-2 rounded-full px-4 py-1.5 font-sans text-xs tracking-[0.2em] transition-all duration-500",
              "focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-current",
              "dark:border-washi/20 dark:bg-washi/8",
              active
                ? "border-washi/80 bg-washi/60 text-ink dark:border-washi/45 dark:bg-washi/18 dark:text-kinari"
                : "text-ink/65 hover:text-ink dark:text-kinari/60 dark:hover:text-kinari",
            )}
          >
            {subject.name}
            {subject.resonance && (
              <span
                aria-label="共鳴科目"
                title="共鳴科目"
                className="size-1.5 rounded-full bg-matcha shadow-[0_0_6px_var(--color-matcha)]"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
