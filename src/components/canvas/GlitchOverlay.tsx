"use client";

import { useEffect, useState } from "react";
import { GLITCH_DURATION_MS, GLITCH_INTERVAL_MS, SF_COLOR_MIN_CHAPTER } from "@/data/scenery";
import { useRandomTimeout } from "@/hooks/useRandomTimeout";
import type { ChapterId } from "@/types";

type GlitchOverlayProps = {
  chapter: ChapterId;
  enabled: boolean;
  /** 値が変わるたびにすぐ1回走らせる（プレビュー用） */
  signal?: number;
};

type Band = { top: number; height: number };

// 風景の一部だけに走らせる（画面全体を覆わない：光過敏への配慮）
const BAND_TOP_RANGE = { min: 20, max: 70 }; // %
const BAND_HEIGHT_RANGE = { min: 2, max: 7 }; // %

const randomBand = (): Band => ({
  top: BAND_TOP_RANGE.min + Math.random() * (BAND_TOP_RANGE.max - BAND_TOP_RANGE.min),
  height: BAND_HEIGHT_RANGE.min + Math.random() * (BAND_HEIGHT_RANGE.max - BAND_HEIGHT_RANGE.min),
});

/** 第3章以降、30秒〜1分に1回、0.15秒だけ走る走査線ノイズ（CLAUDE.md §4.5） */
export function GlitchOverlay({ chapter, enabled, signal }: GlitchOverlayProps) {
  const [band, setBand] = useState<Band | null>(null);

  useRandomTimeout(() => setBand(randomBand()), GLITCH_INTERVAL_MS, enabled);

  useEffect(() => {
    if (!signal || !enabled) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 外部（プレビュー）からの合図で走らせる
    setBand(randomBand());
  }, [signal, enabled]);

  useEffect(() => {
    if (!band) return;
    const timer = window.setTimeout(() => setBand(null), GLITCH_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [band]);

  if (!enabled) return null;

  return (
    <div
      className="sc-glitch absolute inset-0"
      data-active={band !== null}
      data-tone={chapter >= SF_COLOR_MIN_CHAPTER ? "cyan" : "neutral"}
      style={band ? { clipPath: `inset(${band.top}% 0 ${100 - band.top - band.height}% 0)` } : undefined}
    />
  );
}
