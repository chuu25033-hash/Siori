import { PageTransition } from "@/components/layout/PageTransition";
import { RoomPlaceholder } from "@/components/layout/RoomPlaceholder";

export default function MissionsPage() {
  return (
    <PageTransition>
      <RoomPlaceholder title="お務め" note="木札は、これから掛けられる。" />
    </PageTransition>
  );
}
