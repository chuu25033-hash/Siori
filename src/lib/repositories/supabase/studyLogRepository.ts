import type { SupabaseClient } from "@supabase/supabase-js";
import { fromStudyLogRow, toStudyLogRow } from "@/lib/repositories/studyLogRow";
import type { StudyLogRepository } from "@/lib/repositories/types";
import { sanitizeReflection } from "@/features/study/reflection";
import type { StudyLog } from "@/types";

const TABLE = "study_logs";

/** RLS で本人の行だけが見える前提。user_id の条件は念のため明示する */
export function createSupabaseStudyLogRepository(supabase: SupabaseClient): StudyLogRepository {
  return {
    async list(userId) {
      const { data, error } = await supabase.from(TABLE).select("*").eq("user_id", userId);
      if (error) throw error;
      const rows: unknown[] = data ?? [];
      return rows.map(fromStudyLogRow).filter((log): log is StudyLog => log !== null);
    },
    async save(userId, log) {
      const { error } = await supabase.from(TABLE).upsert(toStudyLogRow(log, userId), { onConflict: "user_id,id" });
      if (error) throw error;
    },
    async saveMany(userId, logs) {
      if (logs.length === 0) return;
      const rows = logs.map((log) => toStudyLogRow(log, userId));
      const { error } = await supabase.from(TABLE).upsert(rows, { onConflict: "user_id,id" });
      if (error) throw error;
    },
    async setReflection(userId, logId, reflection) {
      const { error } = await supabase
        .from(TABLE)
        .update({ reflection: sanitizeReflection(reflection) ?? null })
        .eq("user_id", userId)
        .eq("id", logId);
      if (error) throw error;
    },
  };
}
