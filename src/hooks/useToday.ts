"use client";

import { useSyncExternalStore } from "react";
import { toDateKey } from "@/lib/date";
import type { DateKey } from "@/types";

const REFRESH_MS = 60_000;

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, REFRESH_MS);
  return () => window.clearInterval(timer);
}

/**
 * 現実の今日の日付キー。日付をまたいでも追従する。
 * サーバー描画中は null（描画中に new Date() を呼ぶと Cache Components の静的化を妨げるため）。
 */
export function useToday(): DateKey | null {
  return useSyncExternalStore(
    subscribe,
    () => toDateKey(new Date()),
    () => null,
  );
}
