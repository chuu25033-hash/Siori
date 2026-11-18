import { EntranceActions } from "@/components/entrance/EntranceActions";
import { PageTransition } from "@/components/layout/PageTransition";

export default function EntrancePage() {
  return (
    <PageTransition>
      <main className="relative flex min-h-dvh flex-col items-center justify-center px-6 py-16">

        <div className="rise-in flex flex-col items-center gap-5">
          <h1 className="flex flex-col items-center gap-4">
            <span className="font-serif text-5xl font-medium tracking-[0.35em] indent-[0.35em] sm:text-6xl">
              記憶の栞
            </span>
            <span className="font-mono text-xs tracking-[0.6em] indent-[0.6em] text-ink/50 dark:text-kinari/50">
              - SHIORI -
            </span>
          </h1>
          <p
            className="rise-in mt-6 font-serif text-sm tracking-[0.3em] indent-[0.3em] text-ink/70 [animation-delay:400ms] dark:text-kinari/70"
          >
            静かな縁側で、今日の学びを綴る。
          </p>
        </div>

        <div className="rise-in mt-16 [animation-delay:800ms]">
          <EntranceActions />
        </div>
      </main>
    </PageTransition>
  );
}
