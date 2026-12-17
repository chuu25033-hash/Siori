"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { toDateKey } from "@/lib/date";
import { formatMinutes } from "@/lib/kanji";
import type { DateKey } from "@/types";

type RealCalendarProps = {
  today: DateKey;
  minutesByDate: Map<DateKey, number>;
  selected: DateKey;
  onSelect: (date: DateKey) => void;
};

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

/** 学習時間の濃淡（抹茶色の単色の段階）。しきい値は分 */
const LEVELS: { min: number; className: string }[] = [
  { min: 120, className: "bg-matcha/90 text-washi" },
  { min: 60, className: "bg-matcha/65 text-washi" },
  { min: 30, className: "bg-matcha/40" },
  { min: 1, className: "bg-matcha/20" },
];

const levelClass = (minutes: number) => LEVELS.find((l) => minutes >= l.min)?.className ?? "";

/** 現実の暦。ループする十二月とは切り離し、実日付で積み重ねを振り返る（CLAUDE.md §3.3） */
export function RealCalendar({ today, minutesByDate, selected, onSelect }: RealCalendarProps) {
  const [cursor, setCursor] = useState(() => {
    const [y, m] = today.split("-").map(Number);
    return { year: y, month: m - 1 };
  });
  const first = new Date(cursor.year, cursor.month, 1);
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
  const cells: (DateKey | null)[] = [
    ...Array.from({ length: first.getDay() }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => toDateKey(new Date(cursor.year, cursor.month, i + 1))),
  ];
  const isCurrentMonth = toDateKey(first).slice(0, 7) === today.slice(0, 7);
  const move = (delta: number) =>
    setCursor(({ year, month }) => {
      const d = new Date(year, month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between font-serif text-sm tracking-[0.2em]">
        <button type="button" onClick={() => move(-1)} className="px-2 pointer-coarse:min-h-11 pointer-coarse:min-w-11 text-ink/70 hover:text-ink dark:text-kinari/60 dark:hover:text-kinari" aria-label="前の月">
          ‹
        </button>
        <span>
          {cursor.year}年{cursor.month + 1}月
        </span>
        <button
          type="button"
          onClick={() => move(1)}
          disabled={isCurrentMonth}
          className="px-2 pointer-coarse:min-h-11 pointer-coarse:min-w-11 text-ink/70 hover:text-ink disabled:opacity-20 dark:text-kinari/60 dark:hover:text-kinari"
          aria-label="次の月"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center">
        {WEEKDAYS.map((w) => (
          <span key={w} className="pb-1 font-serif text-[0.65rem] tracking-widest text-ink/70 dark:text-kinari/60">
            {w}
          </span>
        ))}
        {cells.map((date, i) => {
          if (!date) return <span key={`blank-${i}`} />;
          const minutes = minutesByDate.get(date) ?? 0;
          const day = Number(date.slice(8));
          const future = date > today;
          return (
            <button
              key={date}
              type="button"
              disabled={future}
              onClick={() => onSelect(date)}
              title={minutes ? `${cursor.month + 1}月${day}日・${formatMinutes(minutes)}` : undefined}
              aria-label={`${cursor.month + 1}月${day}日${minutes ? `、${formatMinutes(minutes)}` : ""}`}
              aria-pressed={selected === date}
              className={cn(
                "aspect-square rounded-sm font-mono text-[0.7rem] tabular-nums transition-shadow",
                "border border-ink/8 dark:border-kinari/8",
                levelClass(minutes),
                future && "opacity-30",
                date === today && "font-semibold",
                selected === date && "ring-1 ring-ink/60 ring-offset-1 ring-offset-washi dark:ring-kinari/70 dark:ring-offset-aitetsu",
              )}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-end gap-1.5 font-sans text-[0.65rem] tracking-widest text-ink/70 dark:text-kinari/60">
        <span className="mr-1">少</span>
        {[...LEVELS].reverse().map((l) => (
          <span key={l.min} className={cn("size-3 rounded-[2px]", l.className)} />
        ))}
        <span className="ml-1">多</span>
      </div>
    </div>
  );
}
