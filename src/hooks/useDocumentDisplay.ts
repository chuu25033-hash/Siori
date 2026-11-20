"use client";

import { useSyncExternalStore } from "react";

export type DocumentDisplay = { isNight: boolean; powerSaving: boolean };

let cached: DocumentDisplay | null = null;

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-power-saving"] });
  return () => observer.disconnect();
}

function getSnapshot(): DocumentDisplay {
  const root = document.documentElement;
  const isNight = root.classList.contains("dark");
  const powerSaving = root.dataset.powerSaving === "true";
  if (!cached || cached.isNight !== isNight || cached.powerSaving !== powerSaving) {
    cached = { isNight, powerSaving };
  }
  return cached;
}

/**
 * <html> に反映済みのテーマ・省電力設定を読む。
 * ThemeScript が描画前に反映するため、SettingsProvider の復元を待たずに初回から正しい値が得られる
 * （待つと、夜の窓辺でも一度薄明の空を描いてから夜へ補間されてしまう）。
 * SSR 中は null（未確定）を返す。
 */
export function useDocumentDisplay(): DocumentDisplay | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}
