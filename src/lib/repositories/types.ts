import type { User } from "@/types";

export interface UserRepository {
  getCurrent(): Promise<User | null>;
  create(input: Pick<User, "displayName" | "isGuest">): Promise<User>;
}
