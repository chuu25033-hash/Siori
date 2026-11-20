"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { createGuestSeed } from "@/data/guestSeed";
import { toDateKey } from "@/lib/date";
import { userRepository } from "@/lib/repositories";
import { useGame } from "@/stores/GameProvider";
import type { User } from "@/types";

export function EntranceActions() {
  const router = useRouter();
  const { replace } = useGame();
  // undefined = 確認中（SSR 直後）。確認前にボタンを出すと表示が入れ替わってちらつく
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    userRepository.getCurrent().then(setUser);
    // 窓辺が遷移と同じコミットで描画されないと、引き戸の enter アニメーションが発火しない
    router.prefetch("/engawa");
  }, [router]);

  const enter = () => router.push("/engawa", { transitionTypes: ["shoji-open"] });

  // 擬似ログイン：端末内に滞在の記録がなければ作ってから上がる
  const start = async () => {
    if (!user) await userRepository.create({ displayName: "旅の人", isGuest: false });
    enter();
  };

  const startWithSample = async () => {
    await userRepository.create({ displayName: "ゲスト", isGuest: true });
    replace(createGuestSeed(toDateKey(new Date())));
    enter();
  };

  if (user === undefined) return <div className="h-32" aria-hidden />;

  return (
    <div className="flex flex-col items-center gap-3">
      {user && (
        <p className="mb-1 font-serif text-sm tracking-[0.2em] indent-[0.2em] text-ink/60 dark:text-kinari/60">
          窓辺のランタンは、まだ灯っています。
        </p>
      )}
      <Button variant="primary" onClick={start}>
        {user ? "滞在を続ける" : "滞在を始める"}
      </Button>
      {/* 既存の記録を見本で上書きしないよう、見本は記録のない端末かゲストのときだけ出す */}
      {(!user || user.isGuest) && (
        <Button onClick={startWithSample} className="border-transparent text-ink/70 dark:text-kinari/70">
          見本の記録で覗く
        </Button>
      )}
    </div>
  );
}
