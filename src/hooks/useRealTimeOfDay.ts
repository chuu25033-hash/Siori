"use client";

import { useSyncExternalStore } from "react";
import { CLOCK_REFRESH_MS } from "@/data/scenery";
import { getTimeOfDay } from "@/features/scenery/getTimeOfDay";
import type { TimeOfDay } from "@/types";

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, CLOCK_REFRESH_MS);
  return () => window.clearInterval(timer);
}

/**
 * 実時刻の時間帯。CLOCK_REFRESH_MS ごとに判定し直す。
 * サーバー描画中は時刻を読まない（null）。描画中に new Date() を呼ぶと Cache Components の静的化を妨げるため。
 */
export function useRealTimeOfDay(): TimeOfDay | null {
  return useSyncExternalStore(
    subscribe,
    () => getTimeOfDay(new Date()),
    () => null,
  );
}
