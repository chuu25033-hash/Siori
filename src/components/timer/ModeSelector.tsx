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

/** すりガラスのカプセルに収めた、律動／無窮の切替 */
export function ModeSelector({ value, onChange }: ModeSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="計り方"
      className="glass inline-flex items-center rounded-full p-1 dark:border-washi/20 dark:bg-washi/8"
    >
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
              "rounded-full px-5 py-1.5 pl-[calc(1.25rem+0.3em)] font-serif text-sm tracking-[0.3em] transition-all duration-500",
              "focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-current",
              active
                ? "bg-washi/60 text-ink shadow-[0_1px_8px_color-mix(in_oklab,var(--color-sumi)_12%,transparent)] dark:bg-washi/15 dark:text-kinari"
                : "text-ink/55 hover:text-ink dark:text-kinari/55 dark:hover:text-kinari",
            )}
          >
            {mode.label}
          </button>
        );
      })}
    </div>
  );
}
