"use client";

import { useEffect, useState } from "react";
import { SceneryCanvas } from "@/components/canvas/SceneryCanvas";
import { DEFAULT_DISTANT_LIGHTS, MAX_DISTANT_LIGHTS } from "@/data/scenery";
import { getTimeOfDay } from "@/features/scenery/getTimeOfDay";
import { cn } from "@/lib/cn";
import type { ChapterId, TimeOfDay } from "@/types";

const CHAPTERS: ChapterId[] = [1, 2, 3, 4, 5];
const TIMES: { id: TimeOfDay | "now"; label: string }[] = [
  { id: "now", label: "実時刻" },
  { id: "dawn", label: "夜明け" },
  { id: "day", label: "昼" },
  { id: "evening", label: "夕方" },
  { id: "night", label: "夜" },
];

type ChipProps = { active: boolean; onClick: () => void; children: React.ReactNode };

function Chip({ active, onClick, children }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-sm border px-2 py-1 text-xs tracking-widest transition-colors",
        active ? "border-matcha bg-matcha text-washi" : "border-ink/20 hover:border-matcha/60",
      )}
    >
      {children}
    </button>
  );
}

export function ScenePreview() {
  const [chapter, setChapter] = useState<ChapterId>(1);
  const [time, setTime] = useState<TimeOfDay | "now">("now");
  const [now, setNow] = useState<TimeOfDay>("day");
  const [powerSaving, setPowerSaving] = useState(false);
  const [resting, setResting] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [lights, setLights] = useState(DEFAULT_DISTANT_LIGHTS);
  const [showTimer, setShowTimer] = useState(true);
  const [panelOpen, setPanelOpen] = useState(true);
  const [trainSignal, setTrainSignal] = useState(0);
  const [glitchSignal, setGlitchSignal] = useState(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 実時刻はマウント後に取る（SSR と一致させるため）
    setNow(getTimeOfDay(new Date()));
  }, []);

  const timeOfDay = time === "now" ? now : time;
  // 見本の文字色は、アプリ側では昼/夜テーマが担う。ここでは空の暗さに合わせて切り替える
  const darkSky = wireframe || chapter === 3 || (chapter <= 3 && timeOfDay === "night");

  const toggles: { label: string; value: boolean; set: (v: boolean) => void }[] = [
    { label: "省電力", value: powerSaving, set: setPowerSaving },
    { label: "休憩中", value: resting, set: setResting },
    { label: "ワイヤーフレーム", value: wireframe, set: setWireframe },
    { label: "タイマー見本", value: showTimer, set: setShowTimer },
  ];

  return (
    <main className="relative min-h-dvh">
      <SceneryCanvas
        chapter={chapter}
        timeOfDay={timeOfDay}
        isPowerSaving={powerSaving}
        isResting={resting}
        isWireframeMode={wireframe}
        distantLightCount={lights}
        trainSignal={trainSignal}
        glitchSignal={glitchSignal}
      />

      {showTimer && (
        <div className="flex min-h-dvh items-center justify-center">
          <span
            className={cn(
              "timer-glow font-timer text-8xl font-extralight tracking-[0.15em] tabular-nums transition-colors duration-1000",
              darkSky ? "text-kinari" : "text-ink",
            )}
          >
            25:00
          </span>
        </div>
      )}

      <div className="fixed top-4 right-4 z-10 w-72 rounded-sm bg-washi/90 p-4 font-sans text-ink shadow-sm backdrop-blur">
        <button
          type="button"
          onClick={() => setPanelOpen((v) => !v)}
          className="w-full text-left font-serif text-sm tracking-[0.2em]"
        >
          風景プレビュー {panelOpen ? "−" : "＋"}
        </button>
        {panelOpen && (
          <div className="mt-3 flex flex-col gap-3">
            <div className="flex flex-wrap gap-1">
              {CHAPTERS.map((c) => (
                <Chip key={c} active={chapter === c} onClick={() => setChapter(c)}>
                  第{c}章
                </Chip>
              ))}
            </div>
            <div className="flex flex-wrap gap-1">
              {TIMES.map((t) => (
                <Chip key={t.id} active={time === t.id} onClick={() => setTime(t.id)}>
                  {t.label}
                </Chip>
              ))}
            </div>
            <div className="flex flex-wrap gap-1">
              {toggles.map((t) => (
                <Chip key={t.label} active={t.value} onClick={() => t.set(!t.value)}>
                  {t.label}
                </Chip>
              ))}
            </div>
            <label className="flex items-center gap-2 text-xs tracking-widest">
              遠くの灯り
              <input
                type="range"
                min={0}
                max={MAX_DISTANT_LIGHTS}
                value={lights}
                onChange={(e) => setLights(Number(e.target.value))}
                className="flex-1 accent-matcha"
              />
              <span className="w-5 text-right font-mono tabular-nums">{lights}</span>
            </label>
            <div className="flex flex-wrap gap-1">
              <Chip active={false} onClick={() => setTrainSignal((n) => n + 1)}>
                電車を走らせる
              </Chip>
              <Chip active={false} onClick={() => setGlitchSignal((n) => n + 1)}>
                走査線（第3章〜）
              </Chip>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
