"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { RegisterForm } from "@/components/entrance/RegisterForm";
import { userRepository } from "@/lib/repositories";
import type { User } from "@/types";

type View = "menu" | "register";

export function EntranceActions() {
  const router = useRouter();
  // undefined = 確認中（SSR 直後）。確認前にボタンを出すと表示が入れ替わってちらつく
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [view, setView] = useState<View>("menu");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    userRepository.getCurrent().then(setUser);
    // 縁側が遷移と同じコミットで描画されないと、引き戸の enter アニメーションが発火しない
    router.prefetch("/engawa");
  }, [router]);

  const enter = () => router.push("/engawa", { transitionTypes: ["shoji-open"] });

  const login = async () => {
    // Phase 1 の擬似ログイン：端末内の記録があればそのまま上がる
    const current = await userRepository.getCurrent();
    if (current) return enter();
    setNotice("この端末には、まだ滞在の記録がないようです。");
  };

  const startAsGuest = async () => {
    await userRepository.create({ displayName: "ゲスト", isGuest: true });
    enter();
  };

  const register = async (displayName: string) => {
    await userRepository.create({ displayName, isGuest: false });
    enter();
  };

  if (user === undefined) return <div className="h-44" aria-hidden />;

  if (view === "register") {
    return <RegisterForm onSubmit={register} onCancel={() => setView("menu")} />;
  }

  if (user) {
    return (
      <div className="flex flex-col items-center gap-4">
        <p className="font-serif text-sm tracking-[0.2em] indent-[0.2em] text-ink/60 dark:text-kinari/60">
          おかえりなさい、{user.displayName}さん。
        </p>
        <Button variant="primary" onClick={enter}>
          縁側へ上がる
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="primary" onClick={login}>
        ログイン
      </Button>
      <Button onClick={() => setView("register")}>新規登録</Button>
      <Button onClick={startAsGuest} className="border-transparent text-ink/70 dark:text-kinari/70">
        ゲスト体験
        <span className="ml-2 text-xs tracking-normal text-ink/50 dark:text-kinari/50">
          （サンプルデータ入り）
        </span>
      </Button>
      <p aria-live="polite" className="mt-2 h-5 font-serif text-xs tracking-[0.15em] indent-[0.15em] text-ink/60 dark:text-kinari/60">
        {notice}
      </p>
    </div>
  );
}
