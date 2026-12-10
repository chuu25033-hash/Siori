import { describe, expect, it } from "vitest";
import { fromGameStateRow, toGameStateRow } from "@/lib/repositories/gameStateRow";
import type { CloudSnapshot } from "@/types";

const USER = "00000000-0000-0000-0000-000000000001";

const snapshot: CloudSnapshot = {
  progress: {
    lamps: 12,
    totalLampsEarned: 132,
    chapter: 2,
    worldDay: 5,
    unlockedArchives: ["c1-d1", "c2-d1", "c2-d5"],
    readArchives: ["c1-d1"],
    completedMissions: ["first-session"],
  },
  subjects: [{ id: "math", name: "数学" }, { id: "old", name: "古文", archived: true }],
};

describe("toGameStateRow / fromGameStateRow", () => {
  it("行に変えて戻すと、元の進行と科目に戻る", () => {
    expect(fromGameStateRow(toGameStateRow(snapshot, USER))).toEqual(snapshot);
  });

  it("形の合わない行は受け取らない", () => {
    const row = toGameStateRow(snapshot, USER);
    expect(fromGameStateRow(null)).toBeNull();
    expect(fromGameStateRow({ ...row, lamps: -1 })).toBeNull();
    expect(fromGameStateRow({ ...row, lamps: 1.5 })).toBeNull();
    expect(fromGameStateRow({ ...row, chapter: 0 })).toBeNull();
    expect(fromGameStateRow({ ...row, chapter: 6 })).toBeNull();
    expect(fromGameStateRow({ ...row, world_day: 32 })).toBeNull();
    expect(fromGameStateRow({ ...row, read_archives: [1] })).toBeNull();
    expect(fromGameStateRow({ ...row, subjects: [{ id: "x" }] })).toBeNull();
  });
});
