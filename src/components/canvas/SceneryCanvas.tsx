"use client";

import { useEffect, useState } from "react";
import { ForegroundFrame } from "@/components/canvas/ForegroundFrame";
import { GlitchOverlay } from "@/components/canvas/GlitchOverlay";
import { MidgroundLayer } from "@/components/canvas/MidgroundLayer";
import { ParticleCanvas } from "@/components/canvas/ParticleCanvas";
import { countParticles, getParticleKinds } from "@/components/canvas/particles";
import { DEFAULT_DISTANT_LIGHTS, GLITCH_MIN_CHAPTER, MAX_PARTICLES } from "@/data/scenery";
import { getSkyKey } from "@/features/scenery/getSkyKey";
import { usePageVisible } from "@/hooks/usePageVisible";
import { cn } from "@/lib/cn";
import type { ChapterId, TimeOfDay } from "@/types";
import "./scenery.css";

type SceneryCanvasProps = {
  chapter: ChapterId;
  timeOfDay: TimeOfDay;
  isPowerSaving: boolean;
  /** 律動の休憩中（縁側に湯呑みと和菓子が置かれる） */
  isResting?: boolean;
  /** エンディング用：切り絵の塗りを消してワイヤーフレームにする */
  isWireframeMode?: boolean;
  /** 遠くの灯り（他ユーザーの気配）の数 */
  distantLightCount?: number;
  /** 値を変えると電車／グリッチを即座に1回走らせる（プレビュー用） */
  trainSignal?: number;
  glitchSignal?: number;
  className?: string;
};

/**
 * 縁側から見える風景（CLAUDE.md §4.3）。奥から
 * 第1層：空・光源・空の粒子 → 第2層：中景 SVG（遠景／動く層／近景）と地上の粒子 → 光の靄・走査線
 * → 第3層：逆光の縁側フレーム → 上下の暗がり（ビネット）。
 * 和紙の繊維ノイズは body::after（globals.css）が最前面に1枚だけ重ねる。
 */
export function SceneryCanvas({
  chapter,
  timeOfDay,
  isPowerSaving,
  isResting = false,
  isWireframeMode = false,
  distantLightCount = DEFAULT_DISTANT_LIGHTS,
  trainSignal,
  glitchSignal,
  className,
}: SceneryCanvasProps) {
  const skyKey = getSkyKey(chapter, timeOfDay, isWireframeMode);
  const particleKinds = getParticleKinds(chapter, timeOfDay, isWireframeMode);
  // タブ非表示中は CSS アニメーションとタイマーも止める（Canvas は ParticleCanvas 自身が止める）
  const visible = usePageVisible();
  // 初回の色が確定してから補間を有効にする（scenery.css の data-settled を参照）
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setSettled(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, []);
  const cssPaused = isPowerSaving || !visible;

  if (process.env.NODE_ENV !== "production") {
    const total = countParticles([...particleKinds.sky, ...particleKinds.ground]);
    if (total > MAX_PARTICLES) console.warn(`[SceneryCanvas] パーティクル数 ${total} が上限 ${MAX_PARTICLES} を超えています`);
  }

  return (
    <div
      aria-hidden
      className={cn("scenery pointer-events-none fixed inset-0 -z-10 overflow-hidden", className)}
      data-sky={skyKey}
      data-chapter={chapter}
      data-paused={cssPaused}
      data-wireframe={isWireframeMode}
      data-settled={settled}
    >
      {/* 第1層 */}
      <div className="sc-sky absolute inset-0" />
      <div className="sc-sun absolute inset-0" />
      <div className="sc-tint absolute inset-0" />
      <ParticleCanvas kinds={particleKinds.sky} paused={isPowerSaving} paletteKey={skyKey} />

      {/* 第2層 */}
      <MidgroundLayer
        chapter={chapter}
        paused={isPowerSaving}
        suspended={!visible}
        distantLightCount={distantLightCount}
        trainSignal={trainSignal}
      />
      <ParticleCanvas kinds={particleKinds.ground} paused={isPowerSaving} paletteKey={skyKey} />
      {/* タイマーと操作部の背後を淡く均す。田畑の上にも掛かるよう中景の手前に置く */}
      <div className="sc-veil absolute inset-0" />
      {/* 上方から差し込む光の靄（静止した1枚を screen で重ねる） */}
      <div className="sc-halation absolute inset-0" />
      <GlitchOverlay
        chapter={chapter}
        enabled={!cssPaused && chapter >= GLITCH_MIN_CHAPTER}
        signal={glitchSignal}
      />

      {/* 第3層 */}
      <ForegroundFrame isResting={isResting} />
      {/* 上下の暗がり。ヘッダー・フッターの文字を浮かべる下地 */}
      <div className="sc-vignette absolute inset-0" />
    </div>
  );
}
