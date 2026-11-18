import { localUserRepository } from "@/lib/repositories/local/userRepository";

// 永続化の実装を切り替える唯一の場所（Phase 4 で Supabase 実装に差し替える）
export const userRepository = localUserRepository;
