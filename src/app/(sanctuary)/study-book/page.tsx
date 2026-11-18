import { PageTransition } from "@/components/layout/PageTransition";
import { RoomPlaceholder } from "@/components/layout/RoomPlaceholder";

export default function StudyBookPage() {
  return (
    <PageTransition>
      <RoomPlaceholder title="書斎" note="まだ、帳面は白いまま。" />
    </PageTransition>
  );
}
