"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { readJson, writeJson } from "@/lib/storage";
import type { DisplaySettings } from "@/types";

const ENTITY = "settings";

type SettingsContextValue = {
  settings: DisplaySettings;
  /** いま夜の縁側（ダーク）が表示されているか */
  isNight: boolean;
  update: (patch: Partial<DisplaySettings>) => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function resolveDark(theme: DisplaySettings["theme"]) {
  if (theme === "system") return window.matchMedia("(prefers-color-scheme: dark)").matches;
  return theme === "dark";
}

// <html> の class / data 属性に反映する。初回描画前の反映は ThemeScript が担う
function applyToDocument(settings: DisplaySettings): boolean {
  const root = document.documentElement;
  const dark = resolveDark(settings.theme);
  root.classList.toggle("dark", dark);
  root.dataset.powerSaving = String(settings.powerSaving);
  return dark;
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  // SSR と初回ハイドレーションを一致させるため、既定値で始めて effect 内で復元する
  const [settings, setSettings] = useState<DisplaySettings>({ theme: "system", powerSaving: false });
  const [isNight, setIsNight] = useState(false);

  useEffect(() => {
    const stored = readJson<DisplaySettings>(ENTITY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- LocalStorage はマウント後にしか読めない
    setSettings(stored ?? { theme: "system", powerSaving: prefersReducedMotion() });
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- DOM への反映結果を UI に戻す
    setIsNight(applyToDocument(settings));
    if (settings.theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setIsNight(applyToDocument(settings));
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [settings]);

  const update = useCallback((patch: Partial<DisplaySettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      writeJson(ENTITY, next);
      return next;
    });
  }, []);

  return <SettingsContext value={{ settings, isNight, update }}>{children}</SettingsContext>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings は SettingsProvider の内側で使うこと");
  return ctx;
}
