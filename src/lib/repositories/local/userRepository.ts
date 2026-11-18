import { readJson, writeJson } from "@/lib/storage";
import type { UserRepository } from "@/lib/repositories/types";
import type { User } from "@/types";

const ENTITY = "user";

// Phase 1〜3 の擬似ログイン：端末内に1件だけユーザーを保持する
export const localUserRepository: UserRepository = {
  async getCurrent() {
    return readJson<User>(ENTITY);
  },
  async create(input) {
    const user: User = {
      id: crypto.randomUUID(),
      displayName: input.displayName,
      isGuest: input.isGuest,
      createdAt: new Date().toISOString(),
    };
    writeJson(ENTITY, user);
    return user;
  },
};
