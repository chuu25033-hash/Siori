import { PageTransition } from "@/components/layout/PageTransition";
import { Room } from "@/components/layout/Room";
import { StudyBook } from "@/components/study-book/StudyBook";

export default function StudyBookPage() {
  return (
    <PageTransition>
      <Room title="書斎">
        <StudyBook />
      </Room>
    </PageTransition>
  );
}
