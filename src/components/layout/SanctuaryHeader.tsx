import Link from "next/link";
import { FrameTone } from "@/components/layout/FrameTone";
import { Navigation } from "@/components/layout/Navigation";
import { StatusLine } from "@/components/layout/StatusLine";

export function SanctuaryHeader() {
  return (
    <FrameTone
      as="header"
      className="peripheral flex flex-col items-center gap-3 px-6 pt-6 sm:flex-row sm:justify-between sm:px-10"
    >
      <Link
        href="/"
        transitionTypes={["shoji-close"]}
        className="font-serif text-sm tracking-[0.3em] text-ink/70 transition-colors hover:text-matcha dark:text-kinari/70 dark:hover:text-kohaku"
        aria-label="玄関へ戻る"
      >
        白夜の灯
      </Link>
      <Navigation />
      <StatusLine />
    </FrameTone>
  );
}
