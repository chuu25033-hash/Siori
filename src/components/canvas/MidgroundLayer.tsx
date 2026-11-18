import { DistantLights } from "@/components/canvas/DistantLights";
import { Train } from "@/components/canvas/Train";
import { FarLandscape } from "@/components/canvas/midground/FarLandscape";
import { ASPECT, RAIL_Y, VIEW_BOX } from "@/components/canvas/midground/geometry";
import { NearLandscape } from "@/components/canvas/midground/NearLandscape";
import type { ChapterId } from "@/types";

type MidgroundLayerProps = {
  chapter: ChapterId;
  paused: boolean;
  suspended: boolean;
  distantLightCount: number;
  trainSignal?: number;
};

/**
 * 第2層：中景。静止した遠景（ぼかしあり）・動く層（電車・灯り）・近景（田んぼ・電柱）を
 * 別々の SVG に分け、電車や灯りの動きで遠景のぼかしが再計算されないようにする（CLAUDE.md §4.3.4）。
 */
export function MidgroundLayer({ chapter, paused, suspended, distantLightCount, trainSignal }: MidgroundLayerProps) {
  return (
    <>
      <FarLandscape chapter={chapter} />
      <svg className="absolute inset-0 size-full" viewBox={VIEW_BOX} preserveAspectRatio={ASPECT}>
        <Train chapter={chapter} paused={paused} suspended={suspended} signal={trainSignal} railY={RAIL_Y - 1} />
        <DistantLights count={distantLightCount} />
      </svg>
      <NearLandscape />
    </>
  );
}
