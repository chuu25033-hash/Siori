"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { AuthError } from "@supabase/supabase-js";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase/client";

export type AuthAccount = { id: string; email: string | null };

/** unconfigured = Supabase の環境変数がない（端末内だけで動く） */
export type AuthStatus = "unconfigured" | "loading" | "signedOut" | "signedIn";

/** 失敗時は添え書き、成功時は null */
type AuthOutcome = Promise<string | null>;

type AuthContextValue = {
  status: AuthStatus;
  account: AuthAccount | null;
  signUp: (email: string, password: string) => Promise<{ note: string | null; needsConfirmation: boolean }>;
  signIn: (email: string, password: string) => AuthOutcome;
  signOut: () => AuthOutcome;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// Supabase のエラーを、責めない静かな言葉に置き換える（CLAUDE.md §1.3）
function noteFor(error: AuthError): string {
  switch (error.code) {
    case "invalid_credentials":
      return "メールアドレスかパスワードが、違うようです";
    case "email_not_confirmed":
      return "届いた確認のメールを、先に開いてください";
    case "user_already_exists":
      return "このメールアドレスは、もう使われているようです";
    case "weak_password":
      return "パスワードを、もう少し長くしてください";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "少し時間をおいてから、もう一度どうぞ";
    default:
      return "うまく繋がらなかったようです。少し時間をおいて、もう一度どうぞ";
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>(isSupabaseConfigured ? "loading" : "unconfigured");
  const [account, setAccount] = useState<AuthAccount | null>(null);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    // 初回のセッション復元も INITIAL_SESSION として届く
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      setAccount(user ? { id: user.id, email: user.email ?? null } : null);
      setStatus(user ? "signedIn" : "signedOut");
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const supabase = getSupabase();
    if (!supabase) return { note: "いまは、同期の用意がないようです", needsConfirmation: false };
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/study-book` },
    });
    if (error) return { note: noteFor(error), needsConfirmation: false };
    // メール確認が有効なプロジェクトでは、確認が済むまでセッションは作られない
    return { note: null, needsConfirmation: !data.session };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const supabase = getSupabase();
    if (!supabase) return "いまは、同期の用意がないようです";
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? noteFor(error) : null;
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return null;
    const { error } = await supabase.auth.signOut();
    return error ? noteFor(error) : null;
  }, []);

  const value = useMemo(
    () => ({ status, account, signUp, signIn, signOut }),
    [status, account, signUp, signIn, signOut],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth は AuthProvider の内側で使うこと");
  return ctx;
}
