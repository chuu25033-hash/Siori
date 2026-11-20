"use client";

import { ShuinStamp } from "@/components/missions/ShuinStamp";
import type { MissionProgress } from "@/features/missions/getMissionProgress";
import { cn } from "@/lib/cn";
import type { Mission } from "@/types";

type MissionTagProps = {
  mission: Mission;
  progress: MissionProgress;
  onClaim: () => void;
};

/** お務め1件の木札 */
export function MissionTag({ mission, progress, onClaim }: MissionTagProps) {
  const { status } = progress;
  const ratio = progress.target ? progress.current / progress.target : 0;

  return (
    <div
      className={cn(
        "relative flex items-center gap-5 overflow-hidden rounded-sm border px-5 py-4",
        "border-ink/10 bg-washi/80 dark:border-kinari/10 dark:bg-aitetsu/45",
        status === "sealed" && "opacity-75",
      )}
    >
      {/* 木札の紐穴 */}
      <span aria-hidden className="size-2 shrink-0 rounded-full border border-ink/25 dark:border-kinari/25" />

      <div className="flex flex-1 flex-col gap-1.5">
        <p className="font-serif text-sm tracking-[0.15em]">{mission.title}</p>
        <p className="font-sans text-[0.7rem] tracking-[0.12em] text-ink/55 dark:text-kinari/55">{mission.note}</p>
        {status === "pending" && (
          <div className="mt-1 flex items-center gap-3">
            <span className="h-px w-32 bg-ink/10 dark:bg-kinari/10">
              <span className="block h-full bg-matcha/70 dark:bg-kohaku/70" style={{ width: `${ratio * 100}%` }} />
            </span>
            <span className="font-mono text-[0.65rem] text-ink/50 tabular-nums dark:text-kinari/50">
              {progress.current} / {progress.target}
              {progress.unit}
            </span>
          </div>
        )}
      </div>

      <div className="flex w-24 shrink-0 flex-col items-center gap-1">
        {status === "sealed" ? (
          <ShuinStamp />
        ) : (
          <>
            <span className="font-mono text-xs text-ink/60 tabular-nums dark:text-kinari/60">灯 {mission.rewardLamps}</span>
            {status === "ready" && (
              <button
                type="button"
                onClick={onClaim}
                className="rounded-full border border-matcha/50 px-3 py-1 font-serif text-xs tracking-[0.2em] text-matcha transition-colors hover:bg-matcha hover:text-washi dark:border-kohaku/50 dark:text-kohaku dark:hover:bg-kohaku dark:hover:text-sumi"
              >
                受け取る
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
