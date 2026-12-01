import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// NEXT_PUBLIC_ はビルド時に埋め込まれるため、動的な参照にせず直接書く
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let client: SupabaseClient | null = null;

/** 環境変数が揃っていれば Supabase に繋ぐ。未設定なら null（端末内だけで動く） */
export function getSupabase(): SupabaseClient | null {
  if (typeof window === "undefined" || !url || !key) return null;
  client ??= createClient(url, key);
  return client;
}

export const isSupabaseConfigured = Boolean(url && key);
