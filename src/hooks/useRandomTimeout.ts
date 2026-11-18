"use client";

import { useEffect, useRef } from "react";

/**
 * min〜max ms のランダムな間隔で callback を繰り返し呼ぶ。
 * enabled が false の間はタイマー自体を張らない（省電力モードで止めるため）。
 * restartKey が変わると次の発火までの待ちをやり直す。
 */
export function useRandomTimeout(
  callback: () => void,
  range: { min: number; max: number },
  enabled: boolean,
  restartKey?: unknown,
) {
  const callbackRef = useRef(callback);
  useEffect(() => {
    callbackRef.current = callback;
  });

  useEffect(() => {
    if (!enabled) return;
    let timer: number;
    const schedule = () => {
      const delay = range.min + Math.random() * (range.max - range.min);
      timer = window.setTimeout(() => {
        callbackRef.current();
        schedule();
      }, delay);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [enabled, range.min, range.max, restartKey]);
}
