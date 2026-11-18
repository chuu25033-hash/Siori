"use client";

import { useSettings } from "@/stores/SettingsProvider";

export function usePowerSaving() {
  return useSettings().settings.powerSaving;
}
