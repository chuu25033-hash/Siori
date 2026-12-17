"use client";

import { useState } from "react";
import { useAmbientAudio } from "@/components/audio/AmbientAudioProvider";
import { cn } from "@/lib/cn";
import { useSettings } from "@/stores/SettingsProvider";
import type { AmbientSoundId } from "@/types";

const SOUNDS: { id: AmbientSoundId; label: string }[] = [
  { id: "wind", label: "冬の風" },
  { id: "fire", label: "薪の音" },
];

/** フッターの「環境音」。開くと、鳴らす／止めると音源ごとの音量を調整できる */
export function AmbientMixer() {
  const { playing, toggle } = useAmbientAudio();
  const { settings, update } = useSettings();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 pointer-coarse:min-h-11 font-serif text-xs tracking-[0.2em] text-ink/70 transition-colors hover:text-matcha dark:text-kinari/60 dark:hover:text-kinari"
      >
        <span
          aria-hidden
          className={cn("size-1 rounded-full transition-colors", playing ? "bg-kohaku" : "bg-current opacity-40")}
        />
        環境音
      </button>

      {open && (
        <div className="fade-in absolute right-0 bottom-8 z-20 flex w-60 flex-col gap-4 rounded-sm border border-ink/10 bg-washi/95 p-4 text-ink shadow-[0_8px_30px_color-mix(in_oklab,var(--color-sumi)_25%,transparent)] dark:border-kinari/10 dark:bg-aitetsu/95 dark:text-kinari">
          <button
            type="button"
            role="switch"
            aria-checked={playing}
            onClick={toggle}
            className="self-start font-serif text-xs tracking-[0.2em] underline-offset-4 hover:underline"
          >
            {playing ? "音を止める" : "音を鳴らす"}
          </button>
          {SOUNDS.map((sound) => (
            <label key={sound.id} className="flex items-center gap-3 font-sans text-xs tracking-[0.15em]">
              <span className="w-14 shrink-0">{sound.label}</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.volumes[sound.id]}
                onChange={(e) =>
                  update({ volumes: { ...settings.volumes, [sound.id]: Number(e.target.value) } })
                }
                className="flex-1 accent-matcha dark:accent-kohaku"
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
