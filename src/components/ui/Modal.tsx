"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

type ModalProps = {
  label: string;
  onClose: () => void;
  className?: string;
  children: React.ReactNode;
};

/** 和紙の小さな紙面を、暗がりの上に静かに置く。Esc・背景のクリックで閉じる */
export function Modal({ label, onClose, className, children }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  // 毎回の描画で onClose が変わっても、フォーカスを奪い直さないよう最新値だけ参照する
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, []);

  return (
    <div className="fade-in fixed inset-0 z-50 grid place-items-center bg-sumi/55 p-4" onClick={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "drift-in max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-sm bg-washi p-8 text-ink outline-none",
          "shadow-[0_20px_60px_color-mix(in_oklab,var(--color-sumi)_40%,transparent)]",
          "dark:bg-aitetsu dark:text-kinari",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
