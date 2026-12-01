import type { ID, StudyLog, User } from "@/types";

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
  setReflection(userId: ID, logId: ID, reflection: string): Promise<void>;
}
