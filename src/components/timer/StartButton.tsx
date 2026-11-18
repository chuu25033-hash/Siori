"use client";

import { cn } from "@/lib/cn";

type StartButtonProps = {
  label: string;
  onClick?: () => void;
};

/** 外側の輪は下端に隙間を残し、そこに水引の結びを置く（角度は度、0 = 真上・時計回り） */
const OUTER_R = 54;
const INNER_R = 48.5;
const GAP_DEG = 26;

function arc(r: number, fromDeg: number, toDeg: number) {
  const pt = (deg: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return `${(56 + r * Math.cos(rad)).toFixed(2)} ${(56 + r * Math.sin(rad)).toFixed(2)}`;
  };
  const large = (toDeg - fromDeg + 360) % 360 > 180 ? 1 : 0;
  return `M${pt(fromDeg)} A${r} ${r} 0 ${large} 1 ${pt(toDeg)}`;
}

const OUTER_ARC = arc(OUTER_R, 180 + GAP_DEG / 2, 180 - GAP_DEG / 2);

/**
 * 「始める」のトリガー。すりガラスの円に、水引をかたどった極細の二重輪を重ねる。
 * 風景に馴染む淡さを保ちつつ、ホバーで輪と光彩が強まり「押せる」ことを伝える。
 */
export function StartButton({ label, onClick }: StartButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group glass relative grid size-[clamp(5.5rem,14vh,7rem)] place-items-center rounded-full transition-all duration-700",
        "dark:border-washi/15 dark:bg-washi/6",
        "hover:shadow-[0_0_40px_color-mix(in_oklab,var(--color-washi)_35%,transparent)]",
        "focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-current",
      )}
    >
      <svg viewBox="0 0 112 112" className="absolute -inset-2 size-[calc(100%+1rem)] overflow-visible" aria-hidden>
        <path
          d={OUTER_ARC}
          fill="none"
          stroke="currentColor"
          strokeWidth={0.8}
          strokeLinecap="round"
          className="opacity-45 transition-opacity duration-700 group-hover:opacity-90"
        />
        <circle
          cx={56}
          cy={56}
          r={INNER_R}
          fill="none"
          stroke="currentColor"
          strokeWidth={0.5}
          className="opacity-25 transition-opacity duration-700 group-hover:opacity-60"
        />
        {/* 水引のあわじ結び（簡略化した二つの輪と垂れ） */}
        <path
          d="M56 110 C50.5 106.5 47.5 112.5 52 113.5 C54.6 114 56 111.6 56 110 C56 111.6 57.4 114 60 113.5 C64.5 112.5 61.5 106.5 56 110 Z M53.6 113.6 L51 118.5 M58.4 113.6 L61 118.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={0.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="opacity-55 transition-opacity duration-700 group-hover:opacity-100"
        />
      </svg>
      <span className="pl-[0.45em] font-serif text-sm tracking-[0.45em]">{label}</span>
    </button>
  );
}
