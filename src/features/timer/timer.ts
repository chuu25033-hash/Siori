import { RITSUDO } from "@/data/balance";
import type { ID, TimerMode } from "@/types";

export type TimerPhase = "focus" | "break" | "longBreak";

/** 稼働中のタイマー。時刻はすべて epoch ms のタイムスタンプで持ち、経過は都度計算する */
export interface ActiveTimer {
  mode: TimerMode;
  subjectId: ID | null;
  /** 開始時点で今日の共鳴科目だったか */
  resonance: boolean;
  phase: TimerPhase;
  sessionStartedAt: number;
  phaseStartedAt: number;
  pausedAt: number | null;
  /** このフェーズ内で一時停止していた合計 */
  pausedMs: number;
  /** 律動で務めた集中の区切り数（長休憩の判定用） */
  cycleCount: number;
}

const MS_PER_MINUTE = 60_000;

export function startTimer(mode: TimerMode, subjectId: ID | null, resonance: boolean, now: number): ActiveTimer {
  return {
    mode,
    subjectId,
    resonance,
    phase: "focus",
    sessionStartedAt: now,
    phaseStartedAt: now,
    pausedAt: null,
    pausedMs: 0,
    cycleCount: 0,
  };
}

/** フェーズの長さ。無窮の集中には終わりがない */
export function phaseDurationMs(timer: ActiveTimer): number {
  if (timer.phase === "break") return RITSUDO.breakMinutes * MS_PER_MINUTE;
  if (timer.phase === "longBreak") return RITSUDO.longBreakMinutes * MS_PER_MINUTE;
  return timer.mode === "ritsudo" ? RITSUDO.focusMinutes * MS_PER_MINUTE : Number.POSITIVE_INFINITY;
}

export function elapsedMs(timer: ActiveTimer, now: number): number {
  return Math.max(0, (timer.pausedAt ?? now) - timer.phaseStartedAt - timer.pausedMs);
}

export function isPhaseOver(timer: ActiveTimer, now: number): boolean {
  return elapsedMs(timer, now) >= phaseDurationMs(timer);
}

/** 表示する秒数。律動・休憩は残り、無窮は経過 */
export function displaySeconds(timer: ActiveTimer, now: number): number {
  const elapsed = elapsedMs(timer, now);
  const duration = phaseDurationMs(timer);
  if (!Number.isFinite(duration)) return Math.floor(elapsed / 1000);
  return Math.ceil(Math.max(0, duration - elapsed) / 1000);
}

/** 集中した分数（切り捨て）。律動は区切りの長さを超えない */
export function focusMinutes(timer: ActiveTimer, now: number): number {
  return Math.floor(Math.min(elapsedMs(timer, now), phaseDurationMs(timer)) / MS_PER_MINUTE);
}

export function pauseTimer(timer: ActiveTimer, now: number): ActiveTimer {
  return timer.pausedAt === null ? { ...timer, pausedAt: now } : timer;
}

export function resumeTimer(timer: ActiveTimer, now: number): ActiveTimer {
  if (timer.pausedAt === null) return timer;
  return { ...timer, pausedMs: timer.pausedMs + (now - timer.pausedAt), pausedAt: null };
}

/** 律動の集中を務め終えたあとの休憩。4区切りごとに長い休憩にする */
export function startBreak(timer: ActiveTimer, now: number): ActiveTimer {
  const cycleCount = timer.cycleCount + 1;
  return {
    ...timer,
    phase: cycleCount % RITSUDO.cyclesBeforeLongBreak === 0 ? "longBreak" : "break",
    phaseStartedAt: now,
    pausedAt: null,
    pausedMs: 0,
    cycleCount,
  };
}

export function formatClock(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function isActiveTimer(value: unknown): value is ActiveTimer {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    (v.mode === "ritsudo" || v.mode === "mukyu") &&
    typeof v.phaseStartedAt === "number" &&
    typeof v.sessionStartedAt === "number" &&
    typeof v.pausedMs === "number"
  );
}
