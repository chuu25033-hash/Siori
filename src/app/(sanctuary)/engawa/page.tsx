import { WindowScenery } from "@/components/canvas/WindowScenery";
import { PageTransition } from "@/components/layout/PageTransition";
import { FocusTimer } from "@/components/timer/FocusTimer";
import { DebugLampButton } from "@/components/window/DebugLampButton";

/** 窓辺（雪見の窓辺）。ルートは旧名の /engawa のまま据え置く（CLAUDE.md §3） */
export default function WindowPage() {
  return (
    <PageTransition>
      {/* 風景は常に夜の暗さなので、テーマに関わらず明るい文字（dark: バリアント）にする */}
      <main className="dark flex flex-1 items-center justify-center px-6 pt-4 pb-[6vh] text-kinari">
        <WindowScenery />
        <FocusTimer />
        <DebugLampButton />
      </main>
    </PageTransition>
  );
}
