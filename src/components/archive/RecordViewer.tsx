"use client";

import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/cn";
import { formatChapter, formatDecemberDay } from "@/lib/kanji";
import type { ArchiveRecord } from "@/types";

type RecordViewerProps = {
  record: ArchiveRecord;
  onClose: () => void;
};

/** 記録を縦書きの和紙に広げる。観測記録だけは等幅の書式にする */
export function RecordViewer({ record, onClose }: RecordViewerProps) {
  const isLog = record.format === "log";

  return (
    <Modal label={record.title} onClose={onClose} className="max-w-3xl p-6 sm:p-10">
      <div
        // 縦書きは右から左へ流れるので、読み始めの右端が見えるよう横スクロールにする
        className="vertical-text mx-auto h-[min(62dvh,32rem)] max-w-full overflow-x-auto overflow-y-hidden"
        tabIndex={0}
      >
        <p className="ml-8 font-serif text-xs tracking-[0.3em] text-ink/50 dark:text-kinari/50">
          {formatChapter(record.chapter)}　{formatDecemberDay(record.day)}
        </p>
        <h2 className="ml-6 font-serif text-lg tracking-[0.25em]">{record.title}</h2>
        <p
          className={cn(
            "ml-6 whitespace-pre-line",
            isLog
              ? "font-mono text-[0.8rem] leading-[2.2] tracking-[0.12em] text-ink/80 dark:text-hikari/85"
              : "font-serif text-[0.95rem] leading-[2.1] tracking-[0.14em]",
          )}
        >
          {record.body}
        </p>
        {record.sender && (
          <p className="mt-auto self-end font-serif text-xs tracking-[0.3em] text-ink/60 dark:text-kinari/60">
            {record.sender}
          </p>
        )}
      </div>
      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={onClose}
          className="font-serif text-xs tracking-[0.3em] text-ink/60 hover:text-ink dark:text-kinari/60 dark:hover:text-kinari"
        >
          蔵に戻す
        </button>
      </div>
    </Modal>
  );
}
