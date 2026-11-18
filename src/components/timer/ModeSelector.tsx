"use client";

import { cn } from "@/lib/cn";
import type { TimerMode } from "@/types";

const MODES: { id: TimerMode; label: string; hint: string }[] = [
  { id: "ritsudo", label: "律動", hint: "決まった間で区切る" },
  { id: "mukyu", label: "無窮", hint: "区切らずに測る" },
];

type ModeSelectorProps = {
  value: TimerMode;
  onChange: (mode: TimerMode) => void;
};

export function ModeSelector({ value, onChange }: ModeSelectorProps) {
  return (
    <div role="radiogroup" aria-label="計り方" className="flex items-center gap-6">
      {MODES.map((mode) => {
        const active = value === mode.id;
        return (
          <button
            key={mode.id}
            type="button"
            role="radio"
            aria-checked={active}
            title={mode.hint}
            onClick={() => onChange(mode.id)}
            className={cn(
              "font-serif text-sm tracking-[0.3em] transition-colors duration-300",
              active
                ? "text-ink dark:text-kinari"
                : "text-ink/40 hover:text-ink/70 dark:text-kinari/40 dark:hover:text-kinari/70",
            )}
          >
            {mode.label}
          </button>
        );
      })}
    </div>
  );
}
