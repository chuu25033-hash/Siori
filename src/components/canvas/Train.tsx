"use client";

import { useEffect, useState } from "react";
import { EMPTY_TRAIN_MIN_CHAPTER, TRAIN_CROSS_MS, TRAIN_INTERVAL_MS } from "@/data/scenery";
import { useRandomTimeout } from "@/hooks/useRandomTimeout";
import type { ChapterId } from "@/types";

type TrainProps = {
  chapter: ChapterId;
  paused: boolean;
  /** タブ非表示中など、一時的に発車を止めたいとき（走行中の電車は消さない） */
  suspended: boolean;
  /** 値が変わるたびにすぐ1本走らせる（プレビュー用） */
  signal?: number;
  /** 線路の高さ（中景 SVG の座標系） */
  railY: number;
};

const WINDOW_XS = [14, 34, 54, 74, 94, 114];
/** 第1章で乗客の影が見える窓 */
const PASSENGER_WINDOW_XS = new Set([14, 54, 94, 114]);

export function Train({ chapter, paused, suspended, signal, railY }: TrainProps) {
  const [runId, setRunId] = useState(0);
  const [running, setRunning] = useState(false);

  const depart = () => {
    setRunId((id) => id + 1);
    setRunning(true);
  };

  useRandomTimeout(
    () => {
      if (!running) depart();
    },
    TRAIN_INTERVAL_MS,
    !paused && !suspended,
  );

  useEffect(() => {
    if (!signal) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 外部（プレビュー）からの合図で発車させる
    setRunId((id) => id + 1);
    setRunning(true);
  }, [signal]);

  // 省電力中は線路だけを残し、走行中の電車も消す
  if (paused || !running) return null;

  const empty = chapter >= EMPTY_TRAIN_MIN_CHAPTER;

  return (
    <g transform={`translate(0 ${railY})`}>
      <g
        key={runId}
        className="sc-train-run"
        style={{ animationDuration: `${TRAIN_CROSS_MS}ms` }}
        onAnimationEnd={() => setRunning(false)}
      >
        <rect className="sc-train sc-shape sc-w-kin" x={0} y={-26} width={136} height={22} rx={4} />
        <rect className="sc-train sc-shape sc-w-kin" x={56} y={-31} width={22} height={5} rx={1.5} />
        {WINDOW_XS.map((x) => (
          <g key={x}>
            <rect className="sc-window sc-shape sc-w-kin" x={x} y={-22} width={12} height={8} rx={1} />
            {/* 第1章だけ、窓に乗客の影がある。第2章以降は誰も乗っていない */}
            {!empty && PASSENGER_WINDOW_XS.has(x) && (
              <circle className="sc-passenger" cx={x + 6} cy={-16} r={2.6} />
            )}
          </g>
        ))}
      </g>
    </g>
  );
}
