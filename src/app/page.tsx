import { EntranceActions } from "@/components/entrance/EntranceActions";
import { PageTransition } from "@/components/layout/PageTransition";

export default function EntrancePage() {
  return (
    <PageTransition>
      <main className="relative flex min-h-dvh flex-col items-center justify-center px-6 py-16">
        <div className="rise-in flex flex-col items-center gap-5">
          <h1 className="flex flex-col items-center gap-4">
            <ruby className="font-serif text-5xl font-medium tracking-[0.35em] indent-[0.35em] sm:text-6xl">
              白夜の灯
              <rt className="pb-2 font-serif text-xs font-normal tracking-[0.5em] text-ink/50 dark:text-kinari/50">
                びゃくやのあかり
              </rt>
            </ruby>
            <span className="font-mono text-xs tracking-[0.5em] indent-[0.5em] text-ink/50 dark:text-kinari/50">
              - BYAKUYA NO AKARI -
            </span>
          </h1>
          <p className="rise-in mt-6 max-w-md text-center font-serif text-sm leading-loose tracking-[0.2em] text-ink/70 [animation-delay:400ms] dark:text-kinari/70">
            年が明けない十二月の窓辺で、
            <br />
            あなたが机に向かった時間そのものに、静かな灯を。
          </p>
          <p className="rise-in max-w-md text-center font-serif text-xs leading-loose tracking-[0.15em] text-ink/50 [animation-delay:600ms] dark:text-kinari/50">
            理解の深さに関わらず、あなたが費やした静かな時間が、
            <br className="hidden sm:inline" />
            この世界の記憶を繋いでいます。
          </p>
        </div>

        <div className="rise-in mt-14 [animation-delay:900ms]">
          <EntranceActions />
        </div>
      </main>
    </PageTransition>
  );
}
