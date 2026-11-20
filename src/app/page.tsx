import { EntranceActions } from "@/components/entrance/EntranceActions";
import { EntranceBackdrop } from "@/components/entrance/EntranceBackdrop";
import { EntranceStage } from "@/components/entrance/EntranceStage";
import { PageTransition } from "@/components/layout/PageTransition";

/**
 * 玄関。中央に置くのはタイトル・英題・1行の添え文・開始ボタンの4要素だけ（CLAUDE.md §3.1）。
 * 背景は雪夜なので、テーマに関わらず明るい文字（dark: バリアント）にする。
 */
export default function EntrancePage() {
  return (
    <PageTransition>
      <EntranceStage className="dark">
        <main className="relative flex min-h-dvh flex-col items-center justify-center px-6 pt-16 pb-[clamp(8rem,22vh,12rem)] text-kinari">
          <EntranceBackdrop />

          <div className="rise-in flex flex-col items-center">
            <h1 className="flex flex-col items-center gap-5">
              <ruby className="font-serif text-5xl font-medium tracking-[0.35em] indent-[0.35em] sm:text-6xl">
                白夜の灯
                <rt className="pb-3 font-serif text-[0.65rem] font-normal tracking-[0.9em] indent-[0.9em] text-kinari/45">
                  びゃくやのあかり
                </rt>
              </ruby>
              {/* 英題は長いので、字間を詰めて狭い画面でも1行に収める */}
              <span className="text-center font-mono text-[0.65rem] tracking-[0.25em] indent-[0.25em] text-kinari/45 sm:text-xs sm:tracking-[0.35em] sm:indent-[0.35em]">
                - Leave a Light in the Unending Snow -
              </span>
            </h1>
            {/* 添え文は1行で見せる（狭い画面では字間を詰めて収める） */}
            <p className="rise-in mt-12 text-center font-serif text-xs leading-loose tracking-[0.12em] whitespace-nowrap text-kinari/70 [animation-delay:500ms] sm:text-sm sm:tracking-[0.22em]">
              あなたが机に向かった静かな時間に、小さな灯を。
            </p>
          </div>

          <div className="rise-in mt-16 [animation-delay:1000ms]">
            <EntranceActions />
          </div>
        </main>
      </EntranceStage>
    </PageTransition>
  );
}
