"use client";

import { SceneryCanvas } from "@/components/canvas/SceneryCanvas";
import { MOCK_PROGRESS } from "@/data/mock";
import { resolveSceneryTime } from "@/features/scenery/resolveSceneryTime";
import { useDocumentDisplay } from "@/hooks/useDocumentDisplay";
import { useRealTimeOfDay } from "@/hooks/useRealTimeOfDay";

/** 縁側の背景。テーマ・省電力・実時刻をつないで SceneryCanvas に渡す */
export function EngawaScenery() {
  const display = useDocumentDisplay();
  const realTime = useRealTimeOfDay();

  // SSR・ハイドレーション中は空を描かない（テーマ確定前に昼の空を出すと夜への補間が走るため）
  if (!display || !realTime) return null;

  return (
    <SceneryCanvas
      // Phase 2 で章・休憩状態を実データにつなぐ
      chapter={MOCK_PROGRESS.chapter}
      timeOfDay={resolveSceneryTime(realTime, display.isNight)}
      isPowerSaving={display.powerSaving}
    />
  );
}
