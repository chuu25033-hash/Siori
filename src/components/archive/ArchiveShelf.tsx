"use client";

import { useState } from "react";
import { RecordViewer } from "@/components/archive/RecordViewer";
import { Paper } from "@/components/ui/Paper";
import { CHAPTER_TITLES } from "@/data/chapters";
import { getArchiveShelf } from "@/features/archive/shelf";
import { cn } from "@/lib/cn";
import { formatChapter, formatDecemberDay } from "@/lib/kanji";
import { useGame } from "@/stores/GameProvider";
import type { ArchiveRecord } from "@/types";

const FORMAT_LABEL: Record<ArchiveRecord["format"], string> = {
  letter: "手紙",
  diary: "日記",
  log: "観測記録",
};

/** 蔵：章ごとに、十二月の日付順で記録を並べる。現在の章より先は見せない（CLAUDE.md §3.4） */
export function ArchiveShelf() {
  const { ready, state, markArchiveRead } = useGame();
  const [open, setOpen] = useState<ArchiveRecord | null>(null);
  if (!ready) return null;

  const shelf = getArchiveShelf(state);

  const read = (record: ArchiveRecord) => {
    markArchiveRead(record.id);
    setOpen(record);
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-10">
      {shelf.map(({ chapter, written, slots }) => {
        return (
          <section key={chapter} aria-label={formatChapter(chapter)} className="flex flex-col gap-4">
            <h2 className="flex items-baseline gap-4 font-serif tracking-[0.3em]">
              <span className="text-sm">{formatChapter(chapter)}</span>
              <span className="text-xs text-ink/70 dark:text-kinari/60">{CHAPTER_TITLES[chapter]}</span>
            </h2>
            {!written ? (
              <p className="font-serif text-xs tracking-[0.15em] text-ink/70 dark:text-kinari/60">
                この十二月の記録は、まだ綴られていないようです。
              </p>
            ) : (
              <ol className="grid gap-2 sm:grid-cols-2">
                {slots.map((slot) => {
                  const { day, id, record } = slot;
                  const unlocked = slot.status !== "sealed";
                  const unread = slot.status === "unread";
                  return (
                    <li key={id}>
                      <Paper className={cn("h-full", !unlocked && "border-dashed bg-transparent dark:bg-transparent")}>
                        <button
                          type="button"
                          disabled={!unlocked}
                          onClick={() => record && read(record)}
                          className="flex w-full items-center gap-4 px-5 py-4 text-left disabled:cursor-default"
                        >
                          <span className="w-20 shrink-0 font-serif text-[0.7rem] tracking-[0.15em] text-ink/70 dark:text-kinari/60">
                            {formatDecemberDay(day)}
                          </span>
                          {record ? (
                            <span className="flex flex-1 flex-col gap-0.5">
                              <span className="font-serif text-sm tracking-[0.15em]">{record.title}</span>
                              <span className="font-sans text-[0.65rem] tracking-[0.2em] text-ink/70 dark:text-kinari/60">
                                {FORMAT_LABEL[record.format]}
                              </span>
                            </span>
                          ) : (
                            <span className="flex-1 font-serif text-xs tracking-[0.2em] text-ink/35 dark:text-kinari/35">
                              封をされた記録
                            </span>
                          )}
                          {unread && (
                            <span role="img" aria-label="未読" className="size-1.5 shrink-0 rounded-full bg-shu" />
                          )}
                        </button>
                      </Paper>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        );
      })}

      {open && <RecordViewer record={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
