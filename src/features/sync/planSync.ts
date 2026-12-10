import { MAX_SUBJECTS } from "@/data/subjects";
import { daysAdvanced, mergeStudyLogs } from "@/features/game/gameReducer";
import { activeSubjects } from "@/features/subjects/subjects";
import type { CloudSnapshot, GameProgress, GameState, ID, StudyLog, Subject } from "@/types";

/**
 * 端末とアカウントの間の同期（CLAUDE.md §2.5）。
 * 通信は行わず、取得済みの値から「端末に何を反映し、何を送るか」だけを決める。
 */

export type SyncInput = {
  local: GameState;
  localSubjects: readonly Subject[];
  /** アカウントのゲーム状態。まだなければ null（初回ログイン時の移行） */
  remote: CloudSnapshot | null;
  remoteLogs: readonly StudyLog[];
  /** 前回この端末で同期が済んだときの科目の一覧。どちらで名前を改めたかを見分けるため */
  baseSubjects: readonly Subject[] | null;
};

export type SyncPlan = {
  /** 端末に反映する状態 */
  state: GameState;
  subjects: Subject[];
  /** アカウントに保存する進行と科目 */
  snapshot: CloudSnapshot;
  /** アカウントの行と違うので送るか */
  snapshotChanged: boolean;
  /** アカウントにない、または中身の違う学習記録 */
  logsToUpload: StudyLog[];
};

export function toProgress(state: GameState): GameProgress {
  return {
    lamps: state.lamps,
    totalLampsEarned: state.totalLampsEarned,
    chapter: state.chapter,
    worldDay: state.worldDay,
    unlockedArchives: state.unlockedArchives,
    readArchives: state.readArchives,
    completedMissions: state.completedMissions,
  };
}

/** a の物語が b より先へ進んでいるか（暦をめくった回数 → 累計の灯 の順に比べる） */
export function isAhead(a: GameProgress, b: GameProgress): boolean {
  const da = daysAdvanced(a);
  const db = daysAdvanced(b);
  if (da !== db) return da > db;
  return a.totalLampsEarned > b.totalLampsEarned;
}

const union = (first: readonly string[], second: readonly string[]): string[] => [
  ...first,
  ...second.filter((id) => !first.includes(id)),
];

/**
 * 灯・章・日付は、先へ進んでいる側をそのまま採る（灯は章と日付に結びつくので混ぜない）。
 * 解放・既読・お務めは取り消すことがないので、和集合にする。
 */
export function mergeProgress(local: GameProgress, remote: GameProgress): GameProgress {
  const lead = isAhead(remote, local) ? remote : local;
  return {
    lamps: lead.lamps,
    totalLampsEarned: lead.totalLampsEarned,
    chapter: lead.chapter,
    worldDay: lead.worldDay,
    unlockedArchives: union(local.unlockedArchives, remote.unlockedArchives),
    readArchives: union(local.readArchives, remote.readArchives),
    completedMissions: union(local.completedMissions, remote.completedMissions),
  };
}

const sameSubject = (a: Subject, b: Subject) => a.name === b.name && Boolean(a.archived) === Boolean(b.archived);

export type SubjectMerge = {
  subjects: Subject[];
  /** 同じ名前で重なった端末の科目 ID → アカウント側の科目 ID（記録の付け替え用） */
  remap: Record<ID, ID>;
};

/**
 * 同じ ID は、前回の同期から端末で改めていれば端末側、そうでなければアカウント側を採る。
 * 端末だけの科目は後ろに足す。同じ名前が別 ID で重なったら、アカウント側に寄せる。
 */
export function mergeSubjects(
  local: readonly Subject[],
  remote: readonly Subject[],
  base: readonly Subject[] | null,
): SubjectMerge {
  const localById = new Map(local.map((s) => [s.id, s]));
  const baseById = new Map((base ?? []).map((s) => [s.id, s]));
  const merged = remote.map((r) => {
    const l = localById.get(r.id);
    const b = baseById.get(r.id);
    return l && b && !sameSubject(l, b) ? l : r;
  });

  const remap: Record<ID, ID> = {};
  for (const s of local) {
    if (merged.some((m) => m.id === s.id)) continue;
    const sameName = merged.find((m) => m.name === s.name);
    if (sameName) {
      remap[s.id] = sameName.id;
      continue;
    }
    // 並べられる数を超えるぶんは、しまった科目として残す（記録の名前は消さない）
    const full = !s.archived && activeSubjects(merged).length >= MAX_SUBJECTS;
    merged.push(full ? { ...s, archived: true } : s);
  }
  return { subjects: merged, remap };
}

export function sameLog(a: StudyLog, b: StudyLog): boolean {
  return (
    a.id === b.id &&
    a.date === b.date &&
    a.startedAt === b.startedAt &&
    a.endedAt === b.endedAt &&
    a.subjectId === b.subjectId &&
    a.mode === b.mode &&
    a.minutes === b.minutes &&
    a.completed === b.completed &&
    a.resonance === b.resonance &&
    a.lampsEarned === b.lampsEarned &&
    (a.reflection?.trim() || null) === (b.reflection?.trim() || null)
  );
}

/** 送る値の比較用。キーの並びをそろえてから文字列にする */
function snapshotKey(snapshot: CloudSnapshot): string {
  return JSON.stringify({
    progress: toProgress({ ...snapshot.progress, studyLogs: [] }),
    subjects: snapshot.subjects.map((s) => ({ id: s.id, name: s.name, archived: Boolean(s.archived) })),
  });
}

export function sameSnapshot(a: CloudSnapshot, b: CloudSnapshot): boolean {
  return snapshotKey(a) === snapshotKey(b);
}

export function planSync({ local, localSubjects, remote, remoteLogs, baseSubjects }: SyncInput): SyncPlan {
  const { subjects, remap } = remote
    ? mergeSubjects(localSubjects, remote.subjects, baseSubjects)
    : { subjects: [...localSubjects], remap: {} as Record<ID, ID> };

  const localLogs = local.studyLogs.map((log) =>
    log.subjectId && remap[log.subjectId] ? { ...log, subjectId: remap[log.subjectId] } : log,
  );
  const studyLogs = mergeStudyLogs(localLogs, remoteLogs);
  const remoteById = new Map(remoteLogs.map((log) => [log.id, log]));
  const logsToUpload = studyLogs.filter((log) => {
    const sent = remoteById.get(log.id);
    return !sent || !sameLog(log, sent);
  });

  const progress = remote ? mergeProgress(toProgress(local), remote.progress) : toProgress(local);
  const snapshot: CloudSnapshot = { progress, subjects };

  return {
    state: { ...progress, studyLogs },
    subjects,
    snapshot,
    snapshotChanged: !remote || !sameSnapshot(snapshot, remote),
    logsToUpload,
  };
}
