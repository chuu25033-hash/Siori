"use client";

import { DEBUG_LAMP_GRANT } from "@/data/balance";
import { useGame } from "@/stores/GameProvider";

/** 動作確認用。画面の隅に控えめに仮置きする（本実装では外す） */
export function DebugLampButton() {
  const { ready, grantLamps } = useGame();
  if (!ready) return null;

  return (
    <button
      type="button"
      onClick={() => grantLamps(DEBUG_LAMP_GRANT)}
      className="peripheral fixed bottom-2 left-2 z-30 rounded-sm px-2 py-1 font-mono text-[0.65rem] tracking-wider text-kinari/35 transition-colors hover:text-kinari/80"
    >
      +{DEBUG_LAMP_GRANT}灯（テスト用）
    </button>
  );
}
