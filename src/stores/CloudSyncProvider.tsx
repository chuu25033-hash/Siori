"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { SYNC_DEBOUNCE_MS } from "@/data/sync";
import { isSubjectList } from "@/features/subjects/subjects";
import { planSync } from "@/features/sync/planSync";
import { getGameStateRepository, getStudyLogRepository } from "@/lib/repositories";
import { readJson, writeJson } from "@/lib/storage";
import { useAuth } from "@/stores/AuthProvider";
import { useGame } from "@/stores/GameProvider";
import { useSubjects } from "@/stores/SubjectsProvider";
import type { GameState, Subject } from "@/types";

/** off = 未ログイン／未設定。error でも端末内の記録はそのまま残る */
export type SyncStatus = "off" | "syncing" | "synced" | "error";

/** 前回同期が済んだときの科目の一覧。どちらの端末で名前を改めたかを見分けるため（§2.5） */
const BASE_ENTITY = "syncBase";
type SyncBase = { userId: string; subjects: Subject[] };

function readBaseSubjects(userId: string): Subject[] | null {
  const stored = readJson<unknown>(BASE_ENTITY);
  if (typeof stored !== "object" || stored === null) return null;
  const v = stored as Record<string, unknown>;
  return v.userId === userId && isSubjectList(v.subjects) ? v.subjects : null;
}

type Local = { state: GameState; subjects: Subject[] };

const SyncContext = createContext<SyncStatus>("off");

/**
 * ログイン中、端末の進行・科目・学習記録をアカウントと分け合う（CLAUDE.md §2.5）。
 * 端末内を常に正として動き、通信に失敗しても画面の流れは止めない。
 */
export function CloudSyncProvider({ children }: { children: React.ReactNode }) {
  const { account } = useAuth();
  const userId = account?.id ?? null;
  const { ready: gameReady, state, replace } = useGame();
  const { ready: subjectsReady, subjects, replaceAll } = useSubjects();
  const ready = gameReady && subjectsReady;
  const [status, setStatus] = useState<SyncStatus>("off");

  const latest = useRef<Local>({ state, subjects });
  useEffect(() => {
    latest.current = { state, subjects };
  }, [state, subjects]);
  // 同期で反映した（＝アカウントと揃っている）状態。これと同じなら送り直さない
  const settled = useRef<Local | null>(null);
  const running = useRef(false);
  const again = useRef(false);

  const syncOnce = useCallback(
    async (id: string) => {
      const gameRepo = getGameStateRepository();
      const logRepo = getStudyLogRepository();
      if (!gameRepo || !logRepo) return;
      const before = latest.current;
      const [remote, remoteLogs] = await Promise.all([gameRepo.load(id), logRepo.list(id)]);
      const plan = planSync({
        local: before.state,
        localSubjects: before.subjects,
        remote,
        remoteLogs,
        baseSubjects: readBaseSubjects(id),
      });
      await logRepo.saveMany(id, plan.logsToUpload);
      if (plan.snapshotChanged) await gameRepo.save(id, plan.snapshot);
      writeJson(BASE_ENTITY, { userId: id, subjects: plan.subjects } satisfies SyncBase);

      // 待っている間に計測の記録などが増えていたら、上書きせずにもう一度同期する
      if (latest.current !== before) {
        again.current = true;
        return;
      }
      const next: Local = {
        state: JSON.stringify(plan.state) === JSON.stringify(before.state) ? before.state : plan.state,
        subjects: JSON.stringify(plan.subjects) === JSON.stringify(before.subjects) ? before.subjects : plan.subjects,
      };
      settled.current = next;
      if (next.state !== before.state) replace(next.state);
      if (next.subjects !== before.subjects) replaceAll(next.subjects);
    },
    [replace, replaceAll],
  );

  const sync = useCallback(async () => {
    if (!userId) return;
    if (running.current) {
      again.current = true;
      return;
    }
    running.current = true;
    setStatus("syncing");
    try {
      do {
        again.current = false;
        await syncOnce(userId);
      } while (again.current);
      setStatus("synced");
    } catch (error: unknown) {
      console.warn("記録を分け合えませんでした", error);
      setStatus("error");
    } finally {
      running.current = false;
    }
  }, [userId, syncOnce]);

  // ログインした直後（初回ログインなら、端末内の記録をアカウントへ移す）
  useEffect(() => {
    if (!ready || !userId) {
      settled.current = null;
      return;
    }
    settled.current = latest.current;
    // 状態の更新を effect の外（タイマーのコールバック）で行うため、次の機会に始める
    const timer = window.setTimeout(() => void sync(), 0);
    return () => window.clearTimeout(timer);
  }, [ready, userId, sync]);

  // 別の端末で進めたあとに戻ってきたとき
  useEffect(() => {
    if (!ready || !userId) return;
    const onVisible = () => {
      if (document.visibilityState === "visible") void sync();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [ready, userId, sync]);

  // 端末内の状態が変わったら、少し間をおいて送る
  useEffect(() => {
    if (!ready || !userId) return;
    const s = settled.current;
    if (s && s.state === state && s.subjects === subjects) return;
    const timer = window.setTimeout(() => void sync(), SYNC_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [ready, userId, state, subjects, sync]);

  // ログアウトしたら、前の同期の様子は見せない
  const value = useMemo<SyncStatus>(() => (ready && userId ? status : "off"), [ready, userId, status]);
  return <SyncContext value={value}>{children}</SyncContext>;
}

export function useSyncStatus(): SyncStatus {
  return useContext(SyncContext);
}
