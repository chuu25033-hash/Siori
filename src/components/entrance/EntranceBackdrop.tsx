"use client";

import { SnowCanvas } from "@/components/canvas/SnowCanvas";
import { EntranceLantern } from "@/components/entrance/EntranceLantern";
import { useDocumentDisplay } from "@/hooks/useDocumentDisplay";
import { usePageVisible } from "@/hooks/usePageVisible";
import "./entrance.css";

/**
 * 玄関の背景：深い夜空、ごくゆっくり舞い落ちる雪、雪の上にともる一つのランタン（CLAUDE.md §3.1）。
 * 省電力時は雪を静止画にし、炎の揺らぎも止める。
 */
export function EntranceBackdrop() {
  const display = useDocumentDisplay();
  const visible = usePageVisible();

  return (
    <div aria-hidden className="entrance-night pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="entrance-sky absolute inset-0" />
      {/* 省電力の判定は <html> に反映済みの値から読む。SSR 中は雪を描かない */}
      {display && <SnowCanvas paused={display.powerSaving || !visible} quiet />}
      <div className="entrance-snowbank absolute inset-0" />
      <div className="entrance-warmth absolute inset-0" />
      <EntranceLantern />
      <div className="entrance-veil absolute inset-0" />
    </div>
  );
}
