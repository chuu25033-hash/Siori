import { AuthGuard } from "@/components/layout/AuthGuard";
import { PageTransition } from "@/components/layout/PageTransition";
import { SanctuaryFooter } from "@/components/layout/SanctuaryFooter";
import { SanctuaryHeader } from "@/components/layout/SanctuaryHeader";
import { SessionResultHost } from "@/components/timer/SessionResultModal";
import { TimerProvider } from "@/stores/TimerProvider";

export default function SanctuaryLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      {/* 部屋を移動しても計測が続くよう、タイマーはレイアウトに持たせる */}
      <TimerProvider>
        {/*
          玄関との行き来（引き戸）はこのレイアウトごと出入りする。
          新しく挿入される DOM の内側にある ViewTransition は enter が発火しないため、
          ページ側だけでなくここにも境界が要る。部屋間の移動ではレイアウトが残るので発火しない。
        */}
        <PageTransition>
          <div className="flex min-h-dvh flex-col">
            <SanctuaryHeader />
            <div className="flex flex-1 flex-col">{children}</div>
            <SanctuaryFooter />
          </div>
        </PageTransition>
        <SessionResultHost />
      </TimerProvider>
    </AuthGuard>
  );
}
