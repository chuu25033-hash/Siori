"use client";

import { useSettings } from "@/stores/SettingsProvider";

export function ThemeToggle() {
  const { isNight, update } = useSettings();

  return (
    <button
      type="button"
      onClick={() => update({ theme: isNight ? "light" : "dark" })}
      className="font-serif text-xs tracking-[0.2em] text-ink/60 transition-colors hover:text-matcha dark:text-kinari/60 dark:hover:text-kinari"
      aria-label={isNight ? "昼の縁側に切り替える" : "夜の縁側に切り替える"}
    >
      {isNight ? "夜の縁側" : "昼の縁側"}
    </button>
  );
}
