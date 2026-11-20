"use client";

import { SceneryCanvas } from "@/components/canvas/SceneryCanvas";
import { useDocumentDisplay } from "@/hooks/useDocumentDisplay";
import { useGame } from "@/stores/GameProvider";

/** 窓辺の背景。テーマ・省電力・章をつないで SceneryCanvas に渡す */
export function WindowScenery() {
  const display = useDocumentDisplay();
  const { state } = useGame();

  // SSR・ハイドレーション中は空を描かない（テーマ確定前に描くと、もう一方の空から補間が走るため）
  if (!display) return null;

  return <SceneryCanvas chapter={state.chapter} isNight={display.isNight} isPowerSaving={display.powerSaving} />;
}
