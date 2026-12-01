"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  createInitialGameState,
  gameReducer,
  getAdvanceOutcome,
  canAdvanceDay,
  isGameState,
  type AdvanceOutcome,
} from "@/features/game/gameReducer";
import { getStudyLogRepository } from "@/lib/repositories";
import type { StudyLogRepository } from "@/lib/repositories/types";
import { readJson, writeJson } from "@/lib/storage";
import { useAuth } from "@/stores/AuthProvider";
import type { GameState, StudyLog } from "@/types";

const ENTITY = "game";

type GameContextValue = {
  /** LocalStorage からの復元が済んだか。済むまで数字は出さない */
  ready: boolean;
  state: GameState;
  recordSession: (log: StudyLog) => void;
  setReflection: (logId: string, reflection: string) => void;
  /** 灯をともして翌日へ。灯が足りなければ null */
  advanceDay: () => AdvanceOutcome | null;
  claimMission: (missionId: string, rewardLamps: number) => void;
  markArchiveRead: (archiveId: string) => void;
  grantLamps: (amount: number) => void;
  /** 状態をまるごと置き換える（見本の記録で始めるとき） */
  replace: (state: GameState) => void;
};

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialGameState);
  const [ready, setReady] = useState(false);
  // advanceDay の結果を、dispatch の前に今の状態から求めるため
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const stored = readJson<unknown>(ENTITY);
    if (isGameState(stored)) dispatch({ type: "hydrate", state: stored });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- LocalStorage はマウント後にしか読めない
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) writeJson(ENTITY, state);
  }, [ready, state]);

  // ログイン中は、学習記録を Supabase にも残す（別の端末の書斎でも見られるように）
  const { account } = useAuth();
  const userId = account?.id ?? null;
  const userIdRef = useRef(userId);
  useEffect(() => {
    userIdRef.current = userId;
  }, [userId]);

  useEffect(() => {
    const repo = getStudyLogRepository();
    if (!ready || !userId || !repo) return;
    let cancelled = false;
    repo
      .list(userId)
      .then((logs) => !cancelled && dispatch({ type: "mergeLogs", logs }))
      .catch((error: unknown) => console.warn("学習記録を読み込めませんでした", error));
    return () => {
      cancelled = true;
    };
  }, [ready, userId]);

  // 送れなくても端末内には残っているので、計測の流れは止めない
  const remote = useCallback((run: (repo: StudyLogRepository, userId: string) => Promise<void>) => {
    const repo = getStudyLogRepository();
    const id = userIdRef.current;
    if (!repo || !id) return;
    run(repo, id).catch((error: unknown) => console.warn("学習記録を送れませんでした", error));
  }, []);

  const recordSession = useCallback(
    (log: StudyLog) => {
      dispatch({ type: "recordSession", log });
      remote((repo, id) => repo.save(id, log));
    },
    [remote],
  );
  const setReflection = useCallback(
    (logId: string, reflection: string) => {
      dispatch({ type: "setReflection", logId, reflection });
      remote((repo, id) => repo.setReflection(id, logId, reflection));
    },
    [remote],
  );
  const advanceDay = useCallback(() => {
    const current = stateRef.current;
    if (!canAdvanceDay(current)) return null;
    const outcome = getAdvanceOutcome(current);
    dispatch({ type: "advanceDay" });
    return outcome;
  }, []);
  const claimMission = useCallback(
    (missionId: string, rewardLamps: number) => dispatch({ type: "claimMission", missionId, rewardLamps }),
    [],
  );
  const markArchiveRead = useCallback((archiveId: string) => dispatch({ type: "markArchiveRead", archiveId }), []);
  const grantLamps = useCallback((amount: number) => dispatch({ type: "grantLamps", amount }), []);
  const replace = useCallback((next: GameState) => {
    writeJson(ENTITY, next);
    dispatch({ type: "hydrate", state: next });
  }, []);

  const value = useMemo(
    () => ({
      ready,
      state,
      recordSession,
      setReflection,
      advanceDay,
      claimMission,
      markArchiveRead,
      grantLamps,
      replace,
    }),
    [ready, state, recordSession, setReflection, advanceDay, claimMission, markArchiveRead, grantLamps, replace],
  );

  return <GameContext value={value}>{children}</GameContext>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame は GameProvider の内側で使うこと");
  return ctx;
}
