import { describe, expect, it } from "vitest";
import { archiveId } from "@/data/archives";
import { getArchiveShelf, hasUnreadArchive } from "@/features/archive/shelf";
import { makeState } from "@/test/fixtures";

describe("getArchiveShelf", () => {
  it("今の章までを新しい順に並べ、先の章は見せない", () => {
    const shelf = getArchiveShelf(makeState({ chapter: 2 }));
    expect(shelf.map((c) => c.chapter)).toEqual([2, 1]);
  });

  it("各章は七つの枠を十二月の日付順に持つ", () => {
    const [first] = getArchiveShelf(makeState());
    expect(first.slots.map((s) => s.day)).toEqual([1, 5, 11, 18, 24, 28, 31]);
  });

  it("解放前は封をされ、題（record）を持たない", () => {
    const [first] = getArchiveShelf(makeState({ unlockedArchives: [] }));
    expect(first.slots.every((s) => s.status === "sealed" && s.record === null)).toBe(true);
  });

  it("解放済みで開いていなければ未読、開けば既読", () => {
    const id = archiveId(1, 1);
    const unread = getArchiveShelf(makeState({ unlockedArchives: [id], readArchives: [] }))[0].slots[0];
    expect(unread.status).toBe("unread");
    expect(unread.record?.id).toBe(id);
    const read = getArchiveShelf(makeState({ unlockedArchives: [id], readArchives: [id] }))[0].slots[0];
    expect(read.status).toBe("read");
  });

  it("記録がまだ綴られていない章は written が false", () => {
    const shelf = getArchiveShelf(makeState({ chapter: 3 }));
    expect(shelf.find((c) => c.chapter === 3)?.written).toBe(false);
    expect(shelf.find((c) => c.chapter === 1)?.written).toBe(true);
  });

  it("用意のない ID が解放済みに混ざっていても、封をされたままにする", () => {
    const shelf = getArchiveShelf(makeState({ chapter: 3, unlockedArchives: [archiveId(3, 1)] }));
    expect(shelf[0].slots[0].status).toBe("sealed");
  });
});

describe("hasUnreadArchive", () => {
  it("解放済みのうち一つでも開いていなければ印を灯す", () => {
    const id = archiveId(1, 1);
    expect(hasUnreadArchive({ unlockedArchives: [id], readArchives: [] })).toBe(true);
    expect(hasUnreadArchive({ unlockedArchives: [id], readArchives: [id] })).toBe(false);
    expect(hasUnreadArchive({ unlockedArchives: [], readArchives: [] })).toBe(false);
  });
});
