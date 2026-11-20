"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAmbientAudio } from "@/components/audio/AmbientAudioProvider";
import { MIN_SESSION_MINUTES } from "@/data/balance";
import { FOCUS_WAKE_MS } from "@/data/scenery";
import { calcLamps, type LampBreakdown } from "@/features/lamps/calcLamps";
import {
  focusMinutes,
  isActiveTimer,
  isPhaseOver,
  pauseTimer,
  phaseDurationMs,
  resumeTimer,
  startBreak,
  startTimer,
  type ActiveTimer,
} from "@/features/timer/timer";
import { toDateKey } from "@/lib/date";
import { readJson, removeJson, writeJson } from "@/lib/storage";
import { useGame } from "@/stores/GameProvider";
import type { ID, StudyLog, TimerMode } from "@/types";

const ENTITY = "timer";
const TICK_MS = 1000;

export type SessionResult = {
  /** 1分未満なら記録しない（null） */
  log: StudyLog | null;
  minutes: number;
  breakdown: LampBreakdown;
  completed: boolean;
};

type TimerContextValue = {
  timer: ActiveTimer | null;
  /** 表示用の現在時刻（1秒ごとに更新） */
  now: number;
  result: SessionResult | null;
  start: (mode: TimerMode, subjectId: ID | null, resonance: boolean) => void;
  pause: () => void;
  resume: () => void;
  /** 集中中なら記録して終える。休憩中なら休憩を切り上げる */
  end: () => void;
  /** リザルトを閉じる。一言メモがあれば記録に添える */
  closeResult: (reflection: string) => void;
};

const TimerContext = createContext<TimerContextValue | null>(null);

/**
 * 稼働中のタイマー（CLAUDE.md §2.3）。(sanctuary) のレイアウトに置き、部屋を移動しても計測を続ける。
 * リロードしても LocalStorage から復元し、閉じている間に律動が終わっていればその時点で記録する。
 */
export function TimerProvider({ children }: { children: React.ReactNode }) {
  const { ready, recordSession, setReflection } = useGame();
  const { chime, prime } = useAmbientAudio();
  const [timer, setTimer] = useState<ActiveTimer | null>(null);
  const [result, setResult] = useState<SessionResult | null>(null);
  const [now, setNow] = useState(0);
  const timerRef = useRef<ActiveTimer | null>(null);

  const save = useCallback((next: ActiveTimer | null) => {
    timerRef.current = next;
    setTimer(next);
    if (next) writeJson(ENTITY, next);
    else removeJson(ENTITY);
  }, []);

  useEffect(() => {
    // LocalStorage と時刻はマウント後にしか読めない（SSR と一致させるため）
    const stored = readJson<unknown>(ENTITY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 同上
    if (isActiveTimer(stored)) save(stored);
    setNow(Date.now());
  }, [save]);

  const finishFocus = useCallback(
    (completed: boolean, at: number) => {
      const t = timerRef.current;
      if (!t || t.phase !== "focus") return;
      // 閉じている間に終わっていた場合も、終わるはずだった時刻で記録する
      const endedAt = completed ? Math.min(at, t.phaseStartedAt + t.pausedMs + phaseDurationMs(t)) : at;
      const minutes = focusMinutes(t, endedAt);
      const breakdown = calcLamps(minutes, t.resonance, completed);
      let log: StudyLog | null = null;
      if (minutes >= MIN_SESSION_MINUTES) {
        log = {
          id: crypto.randomUUID(),
          date: toDateKey(new Date(t.sessionStartedAt)),
          startedAt: new Date(t.sessionStartedAt).toISOString(),
          endedAt: new Date(endedAt).toISOString(),
          subjectId: t.subjectId,
          mode: t.mode,
          minutes,
          completed,
          resonance: t.resonance,
          lampsEarned: breakdown.total,
        };
        recordSession(log);
      }
      setResult({ log, minutes, breakdown, completed });
      save(completed && t.mode === "ritsudo" ? startBreak(t, endedAt) : null);
      if (completed) chime();
    },
    [recordSession, save, chime],
  );

  const running = timer !== null;
  useEffect(() => {
    if (!running) return;
    const check = () => {
      const n = Date.now();
      setNow(n);
      const t = timerRef.current;
      // 記録は復元済みのゲーム状態に積む（復元前に積むと上書きで消えてしまう）
      if (!t || t.pausedAt !== null || !ready || !isPhaseOver(t, n)) return;
      if (t.phase === "focus") finishFocus(true, n);
      else {
        save(null);
        chime();
      }
    };
    check();
    const id = window.setInterval(check, TICK_MS);
    return () => window.clearInterval(id);
  }, [running, ready, finishFocus, save, chime]);

  useFocusMode(timer !== null && timer.phase === "focus" && timer.pausedAt === null);

  const value = useMemo<TimerContextValue>(
    () => ({
      timer,
      now,
      result,
      start: (mode, subjectId, resonance) => {
        prime();
        const n = Date.now();
        setNow(n);
        save(startTimer(mode, subjectId, resonance, n));
      },
      pause: () => timerRef.current && save(pauseTimer(timerRef.current, Date.now())),
      resume: () => timerRef.current && save(resumeTimer(timerRef.current, Date.now())),
      end: () => {
        const t = timerRef.current;
        if (!t) return;
        if (t.phase === "focus") finishFocus(false, t.pausedAt ?? Date.now());
        else save(null);
      },
      closeResult: (reflection) => {
        if (result?.log && reflection.trim()) setReflection(result.log.id, reflection);
        setResult(null);
      },
    }),
    [timer, now, result, prime, save, finishFocus, setReflection],
  );

  return <TimerContext value={value}>{children}</TimerContext>;
}

/**
 * 集中中は周縁 UI（.peripheral）をフェードアウトさせる（CLAUDE.md §3.2）。
 * <html data-focus> を切り替え、マウス移動・キー・タップの間だけ data-awake で一時的に戻す。
 */
function useFocusMode(active: boolean) {
  useEffect(() => {
    const root = document.documentElement;
    if (!active) {
      delete root.dataset.focus;
      delete root.dataset.awake;
      return;
    }
    root.dataset.focus = "true";
    let timer = 0;
    const wake = () => {
      root.dataset.awake = "true";
      window.clearTimeout(timer);
      timer = window.setTimeout(() => delete root.dataset.awake, FOCUS_WAKE_MS);
    };
    const events = ["mousemove", "keydown", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, wake));
      delete root.dataset.focus;
      delete root.dataset.awake;
    };
  }, [active]);
}

export function useTimer() {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error("useTimer は TimerProvider の内側で使うこと");
  return ctx;
}
