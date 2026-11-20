"use client";

import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { LOOP_MESSAGES } from "@/data/chapters";
import { formatChapter } from "@/lib/kanji";
import type { ChapterId } from "@/types";

type LoopModalProps = {
  chapter: ChapterId;
  onClose: () => void;
};

/** 十二月三十一日の先で、一月一日ではなく次の章の十二月一日へ巻き戻ったときの静かな知らせ */
export function LoopModal({ chapter, onClose }: LoopModalProps) {
  return (
    <Modal label="年は明けなかった" onClose={onClose} className="text-center">
      <p className="font-serif text-xs tracking-[0.4em] text-ink/50 dark:text-kinari/50">
        {formatChapter(chapter)}・十二月一日
      </p>
      <h2 className="mt-6 font-serif text-xl tracking-[0.3em]">年は、明けなかった。</h2>
      <p className="mt-6 font-serif text-sm leading-loose tracking-[0.12em] whitespace-pre-line text-ink/75 dark:text-kinari/75">
        {LOOP_MESSAGES[chapter]}
      </p>
      <div className="mt-8">
        <Button onClick={onClose}>窓辺に戻る</Button>
      </div>
    </Modal>
  );
}
