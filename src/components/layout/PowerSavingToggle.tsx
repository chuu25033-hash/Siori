"use client";

import { useSettings } from "@/stores/SettingsProvider";
import { cn } from "@/lib/cn";

export function PowerSavingToggle() {
  const { settings, update } = useSettings();
  const on = settings.powerSaving;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => update({ powerSaving: !on })}
      className="group flex items-center gap-2 pointer-coarse:min-h-11 font-sans text-xs tracking-[0.15em] text-ink/70 dark:text-kinari/60"
    >
      <span>省電力</span>
      <span
        aria-hidden
        className={cn(
          "relative h-3.5 w-7 rounded-full border transition-colors duration-300",
          on ? "border-matcha bg-matcha/30" : "border-ink/30 dark:border-kinari/30",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-2 rounded-full transition-transform duration-300",
            on ? "translate-x-3.5 bg-matcha" : "bg-ink/40 dark:bg-kinari/40",
          )}
        />
      </span>
    </button>
  );
}
