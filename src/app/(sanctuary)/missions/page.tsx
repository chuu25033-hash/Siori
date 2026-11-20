import { PageTransition } from "@/components/layout/PageTransition";
import { Room } from "@/components/layout/Room";
import { MissionBoard } from "@/components/missions/MissionBoard";

export default function MissionsPage() {
  return (
    <PageTransition>
      <Room title="お務め">
        <MissionBoard />
      </Room>
    </PageTransition>
  );
}
