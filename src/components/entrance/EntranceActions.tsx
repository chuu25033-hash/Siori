"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSetLantern } from "@/components/entrance/EntranceStage";
import { LanternButton } from "@/components/entrance/LanternButton";
import { createGuestSeed } from "@/data/guestSeed";
import { ENTRANCE_LIGHT_MS } from "@/data/scenery";
import { toDateKey } from "@/lib/date";
import { userRepository } from "@/lib/repositories";
import { useGame } from "@/stores/GameProvider";
import type { User } from "@/types";

/** 発表・動作確認用。`/?sample` で開いたときだけ、開始ボタンで見本の記録を入れる（CLAUDE.md §2.4） */
const SAMPLE_PARAM = "sample";

export function EntranceActions() {
  const router = useRouter();
  const { replace } = useGame();
  const setLantern = useSetLantern();
  // undefined = 確認中（SSR 直後）
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    userRepository.getCurrent().then(setUser);
    // 窓辺が遷移と同じコミットで描画されないと、引き戸の enter アニメーションが発火しない
    router.prefetch("/engawa");
  }, [router]);

  const enter = async () => {
    setLeaving(true);
    // 灯がともる（光が広がり、画面がほのかに暖まる）のを見せてから窓辺へ移る。省電力時は待たない
    setLantern("lit");
    const powerSaving = document.documentElement.dataset.powerSaving === "true";
    const lit = new Promise((resolve) => window.setTimeout(resolve, powerSaving ? 0 : ENTRANCE_LIGHT_MS));

    if (new URLSearchParams(window.location.search).has(SAMPLE_PARAM)) {
      await userRepository.create({ displayName: "ゲスト", isGuest: true });
      replace(createGuestSeed(toDateKey(new Date())));
    } else if (!user) {
      // 擬似ログイン：端末内に滞在の記録がなければ作ってから上がる
      await userRepository.create({ displayName: "旅の人", isGuest: false });
    }
    await lit;
    router.push("/engawa", { transitionTypes: ["shoji-open"] });
  };

  // ボタンに手が近づくと、ランタンの炎が少し強まる（押したあとは灯ったままにする）
  const near = (on: boolean) => {
    if (!leaving) setLantern(on ? "near" : "idle");
  };

  // 文言は初回も継続も同じにし、「ここから始まる」ことを一目で伝える（CLAUDE.md §3.1）
  // 記録の確認が済むまでは押させない（済む前に押すと、ユーザーを二重に作りうる）
  return (
    <LanternButton
      onClick={enter}
      disabled={user === undefined || leaving}
      onPointerEnter={() => near(true)}
      onPointerLeave={() => near(false)}
      onFocus={() => near(true)}
      onBlur={() => near(false)}
    >
      滞在をはじめる
    </LanternButton>
  );
}
