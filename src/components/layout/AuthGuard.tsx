"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { userRepository } from "@/lib/repositories";

/**
 * 未ログインなら玄関へ戻す。子は確認を待たずに描画する
 * （待つと玄関からの遷移時に enter のビュー遷移が発火しなくなるため）。
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    userRepository.getCurrent().then((user) => {
      if (!user) router.replace("/");
    });
  }, [router]);

  return children;
}
