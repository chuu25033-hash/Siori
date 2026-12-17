import { ARCHIVE_DAYS, archiveId, findArchive } from "@/data/archives";
import { DAYS_IN_DECEMBER, LAMP_COST_PER_DAY, MAX_CHAPTER } from "@/data/balance";
import { sanitizeReflection } from "@/features/study/reflection";
import type { ChapterId, GameState, StudyLog } from "@/types";

export type GameAction =
  | { type: "hydrate"; state: GameState }
  | { type: "recordSession"; log: StudyLog }
  | { type: "setReflection"; logId: string; reflection: string }
  | { type: "mergeLogs"; logs: StudyLog[] }
  | { type: "advanceDay" }
  | { type: "claimMission"; missionId: string; rewardLamps: number }
  | { type: "markArchiveRead"; archiveId: string }
  | { type: "grantLamps"; amount: number };

/** 「翌日へ」を押したときに何が起きるか */
export type AdvanceOutcome = {
  chapter: ChapterId;
  day: number;
  /** 十二月三十一日から次の章の一日へ巻き戻った */
  looped: boolean;
  /** その日に解放された記録（なければ情景テキストを出す） */
  archiveId: string | null;
};

/** 記録が用意されている解放日なら、その ID を返す */
function archiveFor(chapter: ChapterId, day: number): string | null {
  if (!(ARCHIVE_DAYS as readonly number[]).includes(day)) return null;
  const id = archiveId(chapter, day);
  return findArchive(id) ? id : null;
}

export function createInitialGameState(): GameState {
  const first = archiveFor(1, 1);
  return {
    lamps: 0,
    totalLampsEarned: 0,
    chapter: 1,
    worldDay: 1,
    studyLogs: [],
    unlockedArchives: first ? [first] : [],
    readArchives: [],
    completedMissions: [],
  };
}

export function canAdvanceDay(state: GameState): boolean {
  return state.lamps >= LAMP_COST_PER_DAY;
}

/** 翌日の章と日。三十一日の次は一月一日ではなく、次の章の十二月一日（CLAUDE.md §4.4） */
export function getAdvanceOutcome(state: GameState): AdvanceOutcome {
  const looped = state.worldDay >= DAYS_IN_DECEMBER;
  const chapter = (looped ? Math.min(state.chapter + 1, MAX_CHAPTER) : state.chapter) as ChapterId;
  const day = looped ? 1 : state.worldDay + 1;
  return { chapter, day, looped, archiveId: archiveFor(chapter, day) };
}

/** 暦をめくった回数（お務めの判定用）。保存せず章と日から求める */
export function daysAdvanced(state: Pick<GameState, "chapter" | "worldDay">): number {
  return (state.chapter - 1) * DAYS_IN_DECEMBER + state.worldDay - 1;
}

const addUnique = (list: string[], id: string) => (list.includes(id) ? list : [...list, id]);

/**
 * 別の端末で残した学習記録を取り込む。灯の残高は変えない（灯は進行として planSync で扱う）。
 * 同じ ID は端末側を優先し、端末側に一言がなければ届いた一言を添える。変化がなければ元の配列を返す。
 */
export function mergeStudyLogs(local: StudyLog[], incoming: readonly StudyLog[]): StudyLog[] {
  const byId = new Map(incoming.map((log) => [log.id, log]));
  let changed = false;
  const updated = local.map((log) => {
    const remote = byId.get(log.id);
    byId.delete(log.id);
    if (!log.reflection && remote?.reflection) {
      changed = true;
      return { ...log, reflection: remote.reflection };
    }
    return log;
  });
  if (byId.size === 0 && !changed) return local;
  return [...updated, ...byId.values()];
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "hydrate":
      return action.state;
    case "recordSession":
      return {
        ...state,
        studyLogs: [...state.studyLogs, action.log],
        lamps: state.lamps + action.log.lampsEarned,
        totalLampsEarned: state.totalLampsEarned + action.log.lampsEarned,
      };
    case "mergeLogs": {
      const merged = mergeStudyLogs(state.studyLogs, action.logs);
      return merged === state.studyLogs ? state : { ...state, studyLogs: merged };
    }
    case "setReflection":
      return {
        ...state,
        studyLogs: state.studyLogs.map((log) =>
          log.id === action.logId ? { ...log, reflection: sanitizeReflection(action.reflection) } : log,
        ),
      };
    case "advanceDay": {
      if (!canAdvanceDay(state)) return state;
      const outcome = getAdvanceOutcome(state);
      return {
        ...state,
        lamps: state.lamps - LAMP_COST_PER_DAY,
        chapter: outcome.chapter,
        worldDay: outcome.day,
        unlockedArchives: outcome.archiveId
          ? addUnique(state.unlockedArchives, outcome.archiveId)
          : state.unlockedArchives,
      };
    }
    case "claimMission":
      if (state.completedMissions.includes(action.missionId)) return state;
      return {
        ...state,
        completedMissions: [...state.completedMissions, action.missionId],
        lamps: state.lamps + action.rewardLamps,
        totalLampsEarned: state.totalLampsEarned + action.rewardLamps,
      };
    case "markArchiveRead":
      return { ...state, readArchives: addUnique(state.readArchives, action.archiveId) };
    case "grantLamps":
      return {
        ...state,
        lamps: state.lamps + action.amount,
        totalLampsEarned: state.totalLampsEarned + action.amount,
      };
  }
}

const isCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0;

const isInRange = (value: unknown, max: number): value is number => isCount(value) && value >= 1 && value <= max;

const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item: unknown) => typeof item === "string");

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

/** 学習記録1件の形を確かめる。書き換えられた LocalStorage で描画が落ちないように中身まで見る */
export function isStudyLog(value: unknown): value is StudyLog {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.date === "string" &&
    DATE_KEY.test(v.date) &&
    typeof v.startedAt === "string" &&
    typeof v.endedAt === "string" &&
    (v.subjectId === null || typeof v.subjectId === "string") &&
    (v.mode === "ritsudo" || v.mode === "mukyu") &&
    isCount(v.minutes) &&
    typeof v.completed === "boolean" &&
    typeof v.resonance === "boolean" &&
    isCount(v.lampsEarned) &&
    (v.reflection === undefined || typeof v.reflection === "string")
  );
}

/** 保存データの形を確かめる（壊れた・古い・書き換えられたデータで落ちないように。CLAUDE.md §5.8） */
export function isGameState(value: unknown): value is GameState {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    isCount(v.lamps) &&
    isCount(v.totalLampsEarned) &&
    isInRange(v.chapter, MAX_CHAPTER) &&
    isInRange(v.worldDay, DAYS_IN_DECEMBER) &&
    Array.isArray(v.studyLogs) &&
    v.studyLogs.every(isStudyLog) &&
    isStringList(v.unlockedArchives) &&
    isStringList(v.readArchives) &&
    isStringList(v.completedMissions)
  );
}
