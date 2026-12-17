import { ARCHIVE_DAYS, archiveId, findArchive } from "@/data/archives";
import type { ArchiveRecord, ChapterId, GameState } from "@/types";

type ArchiveProgress = Pick<GameState, "chapter" | "unlockedArchives" | "readArchives">;

/** 棚の一枠。record は解放済みのときだけ持つ（封をされた記録の題は見せない） */
export type ArchiveSlot =
  | { day: number; id: string; status: "sealed"; record: null }
  | { day: number; id: string; status: "unread" | "read"; record: ArchiveRecord };

export type ArchiveShelfChapter = {
  chapter: ChapterId;
  /** この章の記録が一つでも綴られているか（第三章以降は将来フェーズ） */
  written: boolean;
  slots: ArchiveSlot[];
};

/** 蔵に並べる章。今の章から新しい順。先の章は見せない（CLAUDE.md §3.4） */
export function getArchiveShelf(state: ArchiveProgress): ArchiveShelfChapter[] {
  return Array.from({ length: state.chapter }, (_, i) => {
    const chapter = (state.chapter - i) as ChapterId;
    const slots = ARCHIVE_DAYS.map((day): ArchiveSlot => {
      const id = archiveId(chapter, day);
      const record = findArchive(id);
      if (!record || !state.unlockedArchives.includes(id)) return { day, id, status: "sealed", record: null };
      return { day, id, status: state.readArchives.includes(id) ? "read" : "unread", record };
    });
    const written = ARCHIVE_DAYS.some((day) => findArchive(archiveId(chapter, day)));
    return { chapter, written, slots };
  });
}

/** ナビの「蔵」に朱色の印を灯すか */
export function hasUnreadArchive(state: Pick<GameState, "unlockedArchives" | "readArchives">): boolean {
  return state.unlockedArchives.some((id) => !state.readArchives.includes(id));
}
