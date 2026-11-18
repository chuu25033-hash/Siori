export type ID = string;
export type ISODateTime = string;

export type TimerMode = "ritsudo" | "mukyu";
export type ThemeMode = "light" | "dark" | "system";

export interface User {
  id: ID;
  displayName: string;
  isGuest: boolean;
  createdAt: ISODateTime;
}

/** Phase 1 で扱う表示系の設定（UserSettings の一部）。 */
export interface DisplaySettings {
  theme: ThemeMode;
  powerSaving: boolean;
}

export type ChapterId = 1 | 2 | 3 | 4 | 5;

/** 風景の時間帯。実時刻から features/scenery/getTimeOfDay で算出する */
export type TimeOfDay = "day" | "evening" | "night" | "dawn";
