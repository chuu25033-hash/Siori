"use client";

import { MissionTag } from "@/components/missions/MissionTag";
import { MISSIONS } from "@/data/missions";
import { getMissionProgress } from "@/features/missions/getMissionProgress";
import { useGame } from "@/stores/GameProvider";

/** お務め：静かな日課の木札を並べる。受け取れるものを先に、朱印済みを後ろに置く */
export function MissionBoard() {
  const { ready, state, claimMission } = useGame();
  if (!ready) return null;

  const order = { ready: 0, pending: 1, sealed: 2 } as const;
  const items = MISSIONS.map((mission) => ({ mission, progress: getMissionProgress(mission, state) })).sort(
    (a, b) => order[a.progress.status] - order[b.progress.status],
  );

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <p className="text-center font-serif text-xs leading-loose tracking-[0.15em] text-ink/60 dark:text-kinari/60">
        急がなくてかまいません。務めたものから、灯を受け取ってください。
      </p>
      <ul className="flex flex-col gap-3">
        {items.map(({ mission, progress }) => (
          <li key={mission.id}>
            <MissionTag
              mission={mission}
              progress={progress}
              onClaim={() => claimMission(mission.id, mission.rewardLamps)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
