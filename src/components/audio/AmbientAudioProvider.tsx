"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createWinterSoundscape, type WinterSoundscape } from "@/lib/audio/winterSoundscape";
import { useSettings } from "@/stores/SettingsProvider";
import type { AmbientSoundId } from "@/types";

type AmbientAudioContextValue = {
  /** 環境音を鳴らしているか（保存しない。自動再生はしない） */
  playing: boolean;
  toggle: () => void;
  /** ユーザー操作の中で呼び、あとで鈴を鳴らせるよう AudioContext を用意しておく */
  prime: () => void;
  chime: () => void;
};

const AmbientAudioContext = createContext<AmbientAudioContextValue | null>(null);

const SOUND_IDS: AmbientSoundId[] = ["wind", "fire"];

/**
 * ルートレイアウトに置き、ページ遷移で音を途切れさせない（CLAUDE.md §2.3）。
 * ブラウザの自動再生制限に従い、AudioContext はユーザー操作の中で初めて作る。
 */
export function AmbientAudioProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings();
  const scapeRef = useRef<WinterSoundscape | null>(null);
  const [playing, setPlaying] = useState(false);

  const ensure = useCallback(() => {
    scapeRef.current ??= createWinterSoundscape();
    void scapeRef.current.resume();
    return scapeRef.current;
  }, []);

  useEffect(() => {
    const scape = scapeRef.current;
    if (!scape) return;
    for (const id of SOUND_IDS) scape.setVolume(id, playing ? settings.volumes[id] : 0);
  }, [playing, settings.volumes]);

  useEffect(() => () => scapeRef.current?.dispose(), []);

  const toggle = useCallback(() => {
    if (!playing) ensure();
    setPlaying((v) => !v);
  }, [ensure, playing]);

  const value = useMemo(
    () => ({
      playing,
      toggle,
      prime: () => void ensure(),
      chime: () => scapeRef.current?.chime(),
    }),
    [playing, toggle, ensure],
  );

  return <AmbientAudioContext value={value}>{children}</AmbientAudioContext>;
}

export function useAmbientAudio() {
  const ctx = useContext(AmbientAudioContext);
  if (!ctx) throw new Error("useAmbientAudio は AmbientAudioProvider の内側で使うこと");
  return ctx;
}
