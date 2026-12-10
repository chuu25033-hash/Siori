export type ID = string;
export type ISODateTime = string;
/** ローカル日付 "YYYY-MM-DD"（現実の実日付） */
export type DateKey = string;

export type TimerMode = "ritsudo" | "mukyu";
export type ThemeMode = "light" | "dark" | "system";

export interface User {
  id: ID;
  displayName: string;
  isGuest: boolean;
  createdAt: ISODateTime;
}

export type AmbientSoundId = "wind" | "fire";

export interface DisplaySettings {
  theme: ThemeMode;
  powerSaving: boolean;
  /** 0.0〜1.0 */
  volumes: Record<AmbientSoundId, number>;
}

/** 何周目の十二月か */
export type ChapterId = 1 | 2 | 3 | 4 | 5;

export interface Subject {
  id: ID;
  name: string;
  /** しまった科目。選択と共鳴からは外すが、過去の記録には名前を残すため消さない */
  archived?: boolean;
}

/** 現実の学習記録。理解度・進捗量は持たない（CLAUDE.md §1.2） */
export interface StudyLog {
  id: ID;
  /** 現実の実日付 */
  date: DateKey;
  startedAt: ISODateTime;
  endedAt: ISODateTime;
  subjectId: ID | null;
  mode: TimerMode;
  minutes: number;
  /** 律動の集中を最後まで務めたか */
  completed: boolean;
  resonance: boolean;
  lampsEarned: number;
  reflection?: string;
}

export interface GameState {
  lamps: number;
  totalLampsEarned: number;
  chapter: ChapterId;
  /** 1〜31（十二月一日〜三十一日） */
  worldDay: number;
  studyLogs: StudyLog[];
  unlockedArchives: string[];
  readArchives: string[];
  completedMissions: string[];
}

/** ゲーム状態のうち、学習記録を除いた進行（Supabase の game_states に1行で持つ） */
export type GameProgress = Omit<GameState, "studyLogs">;

/** アカウントに保存する、進行と科目の一覧 */
export interface CloudSnapshot {
  progress: GameProgress;
  subjects: Subject[];
}

export type ArchiveFormat = "letter" | "diary" | "log";

export interface ArchiveRecord {
  id: string;
  chapter: ChapterId;
  /** 解放される十二月の日 */
  day: number;
  title: string;
  format: ArchiveFormat;
  sender?: string;
  /** 縦書きで表示するプレーンテキスト（改行区切り） */
  body: string;
}

export type MissionGoal =
  | { type: "sessions"; count: number }
  | { type: "totalMinutes"; minutes: number }
  | { type: "reflections"; count: number }
  | { type: "studyDays"; count: number }
  | { type: "mukyuSessions"; count: number }
  | { type: "ritsudoCompleted"; count: number }
  | { type: "daysAdvanced"; count: number };

export interface Mission {
  id: string;
  title: string;
  note: string;
  rewardLamps: number;
  goal: MissionGoal;
}
