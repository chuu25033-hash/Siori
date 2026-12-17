"use client";

import { useSettings } from "@/stores/SettingsProvider";

export function ThemeToggle() {
  const { isNight, update } = useSettings();

  return (
    <button
      type="button"
      onClick={() => update({ theme: isNight ? "light" : "dark" })}
      className="flex items-center pointer-coarse:min-h-11 font-serif text-xs tracking-[0.2em] text-ink/70 transition-colors hover:text-matcha dark:text-kinari/60 dark:hover:text-kinari"
      aria-label={isNight ? "薄明の窓辺に切り替える" : "夜の窓辺に切り替える"}
    >
      {isNight ? "夜の窓辺" : "薄明の窓辺"}
    </button>
  );
}
