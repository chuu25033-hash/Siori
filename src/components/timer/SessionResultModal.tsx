"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { MAX_REFLECTION_LENGTH, MIN_SESSION_MINUTES } from "@/data/balance";
import { reflectionLength } from "@/features/study/reflection";
import { formatMinutes } from "@/lib/kanji";
import { useTimer, type SessionResult } from "@/stores/TimerProvider";

/** 計測の終わり。どの部屋にいても出せるよう (sanctuary) のレイアウトに置く */
export function SessionResultHost() {
  const { result, closeResult } = useTimer();
  if (!result) return null;
  // 結果ごとに入力欄を作り直す
  return <SessionResultModal key={result.log?.id ?? "short"} result={result} onClose={closeResult} />;
}

type SessionResultModalProps = {
  result: SessionResult;
  onClose: (reflection: string) => void;
};

/**
 * 理解度や進捗は問わず、費やした時間そのものを労う（CLAUDE.md §1.2, §3.2）。
 * 「今日、立ち止まって考えたこと」を一言だけ残せる。
 */
function SessionResultModal({ result, onClose }: SessionResultModalProps) {
  const [reflection, setReflection] = useState("");
  const { breakdown } = result;

  if (!result.log) {
    return (
      <Modal label="計測の終わり" onClose={() => onClose("")} className="text-center">
        <p className="font-serif text-sm leading-loose tracking-[0.15em]">
          {MIN_SESSION_MINUTES}分に満たない時間は、まだ灯になりません。
          <br />
          また、気が向いたときに。
        </p>
        <div className="mt-8">
          <Button onClick={() => onClose("")}>窓辺に戻る</Button>
        </div>
      </Modal>
    );
  }

  const lines = [
    { label: `机に向かった${formatMinutes(result.minutes)}`, value: breakdown.base },
    { label: "共鳴", value: breakdown.resonance },
    { label: "律動を最後まで", value: breakdown.completion },
  ].filter((line) => line.value > 0);

  return (
    <Modal label="今日の灯" onClose={() => onClose(reflection)}>
      <p className="text-center font-serif text-sm leading-loose tracking-[0.12em] text-ink/80 dark:text-kinari/80">
        理解の深さに関わらず、
        <br />
        あなたが費やした静かな時間が、
        <br />
        この世界の記憶を繋いでいます。
      </p>

      <div className="mt-7 flex flex-col items-center gap-1">
        <span className="font-serif text-xs tracking-[0.4em] text-ink/70 dark:text-kinari/60">灯った記憶の灯</span>
        <span className="font-mono text-4xl font-light text-matcha tabular-nums dark:text-kohaku">
          {breakdown.total}
        </span>
      </div>
      <dl className="mx-auto mt-4 flex w-56 flex-col gap-1 font-sans text-xs tracking-[0.12em] text-ink/70 dark:text-kinari/65">
        {lines.map((line) => (
          <div key={line.label} className="flex justify-between">
            <dt>{line.label}</dt>
            <dd className="font-mono tabular-nums">+{line.value}</dd>
          </div>
        ))}
      </dl>

      <label className="mt-8 flex flex-col gap-2">
        <span className="font-serif text-xs tracking-[0.2em] text-ink/70 dark:text-kinari/70">
          今日、立ち止まって考えたこと（任意）
        </span>
        <textarea
          value={reflection}
          onChange={(e) => setReflection(e.target.value)}
          maxLength={MAX_REFLECTION_LENGTH}
          rows={3}
          placeholder="分からなかったことも、そのままで。"
          aria-describedby="reflection-count"
          className="resize-none rounded-sm border border-ink/15 bg-kinari/60 p-3 font-serif text-sm leading-relaxed tracking-[0.08em] outline-none placeholder:text-ink/70 focus:border-matcha dark:border-kinari/15 dark:bg-sumi/40 dark:placeholder:text-kinari/60 dark:focus:border-kohaku"
        />
        <span
          id="reflection-count"
          className="self-end font-mono text-[0.7rem] tracking-wider text-ink/70 tabular-nums dark:text-kinari/60"
        >
          {reflectionLength(reflection)} / {MAX_REFLECTION_LENGTH}
        </span>
      </label>

      <div className="mt-6 flex flex-col items-center gap-2">
        <Button variant="primary" onClick={() => onClose(reflection)} disabled={!reflection.trim()}>
          一言を残す
        </Button>
        <Button onClick={() => onClose("")} className="border-transparent">
          残さずに閉じる
        </Button>
      </div>
    </Modal>
  );
}
