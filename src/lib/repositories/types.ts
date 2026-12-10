import type { CloudSnapshot, ID, StudyLog, User } from "@/types";

export interface UserRepository {
  getCurrent(): Promise<User | null>;
  create(input: Pick<User, "displayName" | "isGuest">): Promise<User>;
}

/**
 * ログイン中のアカウントに紐づく学習記録。
 * 未ログイン時は GameState ごと LocalStorage（`game`）に保存されるので、この Repository は使わない。
 */
export interface StudyLogRepository {
  list(userId: ID): Promise<StudyLog[]>;
  /** 同じ ID があれば上書きする（再送しても重複しない） */
  save(userId: ID, log: StudyLog): Promise<void>;
  /** まとめて送る（ログイン前の記録の移行など）。同じ ID は上書きする */
  saveMany(userId: ID, logs: readonly StudyLog[]): Promise<void>;
  setReflection(userId: ID, logId: ID, reflection: string): Promise<void>;
}

/** ログイン中のアカウントに紐づく、進行と科目の一覧（1アカウント1件） */
export interface GameStateRepository {
  /** まだ保存がなければ null */
  load(userId: ID): Promise<CloudSnapshot | null>;
  save(userId: ID, snapshot: CloudSnapshot): Promise<void>;
}
