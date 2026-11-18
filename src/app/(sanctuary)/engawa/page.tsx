import { PageTransition } from "@/components/layout/PageTransition";
import { FocusTimer } from "@/components/timer/FocusTimer";

export default function EngawaPage() {
  return (
    <PageTransition>
      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <FocusTimer />
      </main>
    </PageTransition>
  );
}
