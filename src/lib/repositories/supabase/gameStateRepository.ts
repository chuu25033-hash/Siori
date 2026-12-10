import type { SupabaseClient } from "@supabase/supabase-js";
import { fromGameStateRow, toGameStateRow } from "@/lib/repositories/gameStateRow";
import type { GameStateRepository } from "@/lib/repositories/types";

const TABLE = "game_states";

/** RLS で本人の行だけが見える前提。user_id の条件は念のため明示する */
export function createSupabaseGameStateRepository(supabase: SupabaseClient): GameStateRepository {
  return {
    async load(userId) {
      const { data, error } = await supabase.from(TABLE).select("*").eq("user_id", userId).maybeSingle();
      if (error) throw error;
      if (data === null) return null;
      const snapshot = fromGameStateRow(data);
      // 形の合わない行で端末の状態を上書きしないよう、読めなければ失敗として扱う
      if (!snapshot) throw new Error("game_states の行の形が合いません");
      return snapshot;
    },
    async save(userId, snapshot) {
      const row = { ...toGameStateRow(snapshot, userId), updated_at: new Date().toISOString() };
      const { error } = await supabase.from(TABLE).upsert(row, { onConflict: "user_id" });
      if (error) throw error;
    },
  };
}
