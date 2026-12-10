"use client";

import { useState } from "react";
import {
  SUBJECT_INPUT_CLASS,
  SUBJECT_NOTE_CLASS,
  SUBJECT_TEXT_BUTTON_CLASS,
} from "@/components/study-book/subjectEditorStyles";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/stores/AuthProvider";
import { useSyncStatus, type SyncStatus } from "@/stores/CloudSyncProvider";

type FormMode = "signIn" | "signUp";

/** 同期の様子を、責めない静かな言葉で添える（CLAUDE.md §1.3） */
const SYNC_NOTES: Record<SyncStatus, string | null> = {
  off: null,
  syncing: "記録を、分け合っています",
  synced: "どの端末でも、同じ十二月の続きから過ごせます",
  error: "いまは繋がらないようです。記録はこの端末に残っています",
};

/** Supabase が最低限求める長さ */
const MIN_PASSWORD_LENGTH = 6;

/**
 * 記録の同期（CLAUDE.md §3.3）。ログインすると学習記録・灯・十二月の進み・科目が別の端末とも揃う。
 * 玄関の要素は増やさず（§3.1）、振り返りの場である書斎に置く。
 */
export function SyncAccount() {
  const { status, account, signIn, signUp, signOut } = useAuth();
  const syncStatus = useSyncStatus();
  const [mode, setMode] = useState<FormMode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (status === "unconfigured") {
    return <p className={SUBJECT_NOTE_CLASS}>いまは、この端末の中だけに記録が残ります。</p>;
  }
  if (status === "loading") return null;

  if (status === "signedIn") {
    return (
      <div className="flex flex-col gap-3">
        <p className={SUBJECT_NOTE_CLASS}>
          {account?.email ?? "このアカウント"} で、記録を別の端末とも分け合っています。
        </p>
        {SYNC_NOTES[syncStatus] && (
          <p className={SUBJECT_NOTE_CLASS}>{SYNC_NOTES[syncStatus]}</p>
        )}
        <div>
          <button
            type="button"
            className={SUBJECT_TEXT_BUTTON_CLASS}
            onClick={async () => setNote(await signOut())}
          >
            同期をやめる（ログアウト）
          </button>
        </div>
        {note && <p role="status" className={SUBJECT_NOTE_CLASS}>{note}</p>}
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    if (mode === "signIn") {
      setNote(await signIn(email.trim(), password));
    } else {
      const result = await signUp(email.trim(), password);
      setNote(result.note ?? (result.needsConfirmation ? "確認のメールを送りました。届いたら、開いてください" : null));
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <p className={SUBJECT_NOTE_CLASS}>
        ログインすると、この端末の記録と灯、十二月の続きが、別の端末にも届きます。
      </p>
      <input
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="メールアドレス"
        aria-label="メールアドレス"
        className={SUBJECT_INPUT_CLASS}
      />
      <input
        type="password"
        autoComplete={mode === "signIn" ? "current-password" : "new-password"}
        required
        minLength={MIN_PASSWORD_LENGTH}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder={`パスワード（${MIN_PASSWORD_LENGTH}文字以上）`}
        aria-label="パスワード"
        className={SUBJECT_INPUT_CLASS}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="primary" disabled={busy} className="min-w-36">
          {mode === "signIn" ? "ログイン" : "はじめて登録する"}
        </Button>
        <button
          type="button"
          className={SUBJECT_TEXT_BUTTON_CLASS}
          onClick={() => {
            setMode(mode === "signIn" ? "signUp" : "signIn");
            setNote(null);
          }}
        >
          {mode === "signIn" ? "はじめての方は、こちら" : "登録済みの方は、こちら"}
        </button>
      </div>
      {note && <p role="status" className={SUBJECT_NOTE_CLASS}>{note}</p>}
    </form>
  );
}
