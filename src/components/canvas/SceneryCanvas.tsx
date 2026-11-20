"use client";

import { useEffect, useState } from "react";
import { SnowCanvas } from "@/components/canvas/SnowCanvas";
import { WindowFrame } from "@/components/canvas/WindowFrame";
import { WinterLandscape } from "@/components/canvas/WinterLandscape";
import { usePageVisible } from "@/hooks/usePageVisible";
import { cn } from "@/lib/cn";
import type { ChapterId } from "@/types";
import "./scenery.css";

type SceneryCanvasProps = {
  chapter: ChapterId;
  /** 夜の窓辺（深い夜）か、薄明の窓辺（一段明るい白夜）か */
  isNight: boolean;
  isPowerSaving: boolean;
  className?: string;
};

/**
 * 雪見の窓辺から見る冬の白夜（CLAUDE.md §5.1）。奥から
 * 空 → 沈まない太陽の残光・月 → 星・山並み・谷の靄・麓の街・雪原・大木 → 雪面の照り返し
 * → 雪とダイヤモンドダスト（Canvas）→ 中央を均す靄 → 窓ガラス（霜・結露）と窓枠・ランタン → 暗がり。
 * 和紙の繊維ノイズは body::after（globals.css）が最前面に1枚だけ重ねる。
 */
export function SceneryCanvas({ chapter, isNight, isPowerSaving, className }: SceneryCanvasProps) {
  // タブ非表示中は CSS アニメーションも止める（Canvas は SnowCanvas 自身が止める）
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

  return (
    <div
      aria-hidden
      className={cn("scenery pointer-events-none fixed inset-0 -z-10 overflow-hidden", className)}
      data-theme={isNight ? "night" : "twilight"}
      data-chapter={chapter}
      data-paused={isPowerSaving || !visible}
      data-settled={settled}
    >
      <div className="sc-sky absolute inset-0" />
      <div className="sc-afterglow absolute inset-0" />
      <div className="sc-moon absolute inset-0" />
      <WinterLandscape />
      <div className="sc-snow-glow absolute inset-0" />
      <SnowCanvas paused={isPowerSaving} />
      <div className="sc-veil absolute inset-0" />
      <WindowFrame />
      <div className="sc-vignette absolute inset-0" />
    </div>
  );
}
