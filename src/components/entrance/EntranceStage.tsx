"use client";

import { createContext, useContext, useState } from "react";

/** 玄関のランタンの状態。idle：静かに灯る／near：ボタンに手が近づき少し強まる／lit：灯がともりきる */
export type LanternState = "idle" | "near" | "lit";

const LanternContext = createContext<(state: LanternState) => void>(() => {});

/**
 * 玄関の舞台。開始ボタンの状態を data-lantern に載せ、背景のランタンが CSS だけで応える
 * （ボタンと背景は離れた場所にあるため、状態はここで1つにまとめる）。
 */
export function EntranceStage({ className, children }: { className?: string; children: React.ReactNode }) {
  const [state, setState] = useState<LanternState>("idle");
  return (
    <LanternContext value={setState}>
      <div className={className} data-lantern={state}>
        {children}
      </div>
    </LanternContext>
  );
}

export function useSetLantern() {
  return useContext(LanternContext);
}
