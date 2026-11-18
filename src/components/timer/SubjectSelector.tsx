"use client";

import { MOCK_SUBJECTS } from "@/data/mock";
import { cn } from "@/lib/cn";

type SubjectSelectorProps = {
  value: string | null;
  onChange: (subjectId: string | null) => void;
};

export function SubjectSelector({ value, onChange }: SubjectSelectorProps) {
  return (
    <div role="radiogroup" aria-label="科目" className="flex flex-wrap items-center justify-center gap-2">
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
              "flex items-center gap-1.5 rounded-sm border px-3 py-1 font-sans text-xs tracking-[0.15em] transition-colors duration-300",
              active
                ? "border-matcha/60 bg-matcha/10 text-ink dark:text-kinari"
                : "border-ink/15 text-ink/60 hover:border-ink/30 dark:border-kinari/15 dark:text-kinari/60",
            )}
          >
            {subject.name}
            {subject.resonance && (
              <span
                aria-label="共鳴科目"
                title="共鳴科目"
                className="size-1.5 rounded-full bg-matcha"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
