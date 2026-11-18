import { PageTransition } from "@/components/layout/PageTransition";
import { RoomPlaceholder } from "@/components/layout/RoomPlaceholder";

export default function ArchivePage() {
  return (
    <PageTransition>
      <RoomPlaceholder title="蔵" note="郵便受けには、まだ何も届いていない。" />
    </PageTransition>
  );
}
