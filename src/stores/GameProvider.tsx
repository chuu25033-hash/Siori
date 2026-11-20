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
import { readJson, writeJson } from "@/lib/storage";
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

  const recordSession = useCallback((log: StudyLog) => dispatch({ type: "recordSession", log }), []);
  const setReflection = useCallback(
    (logId: string, reflection: string) => dispatch({ type: "setReflection", logId, reflection }),
    [],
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
