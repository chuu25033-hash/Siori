import { ViewTransition } from "react";

export type TransitionType = "shoji-open" | "shoji-close" | "nav-forward" | "nav-back";

const TYPE_MAP = {
  "shoji-open": "shoji-open",
  "shoji-close": "shoji-close",
  "nav-forward": "nav-forward",
  "nav-back": "nav-back",
  // 種別のない遷移（ブラウザの戻る等）は動かさない
  default: "none",
} as const;

/**
 * 各 page.tsx の中身を包む。レイアウトは遷移中も残り enter/exit が発火しないため、
 * ページ単位で置くこと。
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter={TYPE_MAP} exit={TYPE_MAP} default="none">
      {children}
    </ViewTransition>
  );
}
