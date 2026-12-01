import { localUserRepository } from "@/lib/repositories/local/userRepository";
import { createSupabaseStudyLogRepository } from "@/lib/repositories/supabase/studyLogRepository";
import type { StudyLogRepository } from "@/lib/repositories/types";
import { getSupabase } from "@/lib/supabase/client";

// 永続化の実装を切り替える唯一の場所
export const userRepository = localUserRepository;

/** Supabase が未設定なら null（学習記録は端末内の GameState にだけ残る） */
export function getStudyLogRepository(): StudyLogRepository | null {
  const supabase = getSupabase();
  return supabase ? createSupabaseStudyLogRepository(supabase) : null;
}
