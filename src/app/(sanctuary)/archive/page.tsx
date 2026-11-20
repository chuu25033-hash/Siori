import { ArchiveShelf } from "@/components/archive/ArchiveShelf";
import { PageTransition } from "@/components/layout/PageTransition";
import { Room } from "@/components/layout/Room";

export default function ArchivePage() {
  return (
    <PageTransition>
      <Room title="蔵">
        <ArchiveShelf />
      </Room>
    </PageTransition>
  );
}
