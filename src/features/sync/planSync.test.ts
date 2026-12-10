import { describe, expect, it } from "vitest";
import { DAYS_IN_DECEMBER, LAMP_COST_PER_DAY } from "@/data/balance";
import { MAX_SUBJECTS } from "@/data/subjects";
import { isAhead, mergeProgress, mergeSubjects, planSync, toProgress } from "@/features/sync/planSync";
import { makeLog, makeState } from "@/test/fixtures";
import type { Subject } from "@/types";

const SUBJECTS: Subject[] = [
  { id: "math", name: "数学" },
  { id: "english", name: "英語" },
];

describe("isAhead / mergeProgress", () => {
  it("暦を多くめくった側を先とみなす", () => {
    const a = toProgress(makeState({ worldDay: 5, totalLampsEarned: 10 }));
    const b = toProgress(makeState({ worldDay: 3, totalLampsEarned: 500 }));
    expect(isAhead(a, b)).toBe(true);
    expect(isAhead(b, a)).toBe(false);
  });

  it("章が進んでいれば、日付が小さくても先とみなす", () => {
    const a = toProgress(makeState({ chapter: 2, worldDay: 1 }));
    const b = toProgress(makeState({ chapter: 1, worldDay: DAYS_IN_DECEMBER }));
    expect(isAhead(a, b)).toBe(true);
  });

  it("めくった回数が同じなら、累計の灯が多い側を先とみなす", () => {
    const a = toProgress(makeState({ totalLampsEarned: 40 }));
    const b = toProgress(makeState({ totalLampsEarned: 30 }));
    expect(isAhead(a, b)).toBe(true);
    expect(isAhead(a, a)).toBe(false);
  });

  it("灯・章・日付は先の側をまとめて採り、解放・既読・お務めは和集合にする", () => {
    const local = toProgress(
      makeState({ lamps: 5, totalLampsEarned: 5, unlockedArchives: ["a"], readArchives: ["a"] }),
    );
    const remote = toProgress(
      makeState({
        lamps: 10,
        totalLampsEarned: 10 + LAMP_COST_PER_DAY,
        worldDay: 2,
        unlockedArchives: ["a", "b"],
        completedMissions: ["m1"],
      }),
    );
    expect(mergeProgress(local, remote)).toEqual({
      lamps: 10,
      totalLampsEarned: 10 + LAMP_COST_PER_DAY,
      chapter: 1,
      worldDay: 2,
      unlockedArchives: ["a", "b"],
      readArchives: ["a"],
      completedMissions: ["m1"],
    });
  });
});

describe("mergeSubjects", () => {
  it("前回の同期から端末で変えていなければ、アカウント側の名前を採る", () => {
    const remote = [{ id: "math", name: "数理" }, SUBJECTS[1]];
    expect(mergeSubjects(SUBJECTS, remote, SUBJECTS).subjects).toEqual(remote);
  });

  it("端末で名前を改めていれば、端末側を採る", () => {
    const local = [{ id: "math", name: "線形代数" }, SUBJECTS[1]];
    expect(mergeSubjects(local, SUBJECTS, SUBJECTS).subjects).toEqual(local);
  });

  it("前回の同期が分からないときは、アカウント側を採る", () => {
    const local = [{ id: "math", name: "線形代数" }];
    expect(mergeSubjects(local, SUBJECTS, null).subjects).toEqual(SUBJECTS);
  });

  it("端末だけの科目は後ろに足す", () => {
    const local = [...SUBJECTS, { id: "phys", name: "物理" }];
    expect(mergeSubjects(local, SUBJECTS, null).subjects.map((s) => s.id)).toEqual(["math", "english", "phys"]);
  });

  it("同じ名前の科目が別 ID で重なったら、アカウント側に寄せる", () => {
    const local = [{ id: "phys-a", name: "物理" }];
    const remote = [...SUBJECTS, { id: "phys-b", name: "物理" }];
    const result = mergeSubjects(local, remote, null);
    expect(result.subjects).toEqual(remote);
    expect(result.remap).toEqual({ "phys-a": "phys-b" });
  });

  it("並べられる数を超える端末の科目は、しまった科目として足す", () => {
    const remote = Array.from({ length: MAX_SUBJECTS }, (_, i) => ({ id: `r${i}`, name: `科目${i}` }));
    const result = mergeSubjects([{ id: "extra", name: "追加" }], remote, null);
    expect(result.subjects.at(-1)).toEqual({ id: "extra", name: "追加", archived: true });
  });
});

describe("planSync", () => {
  it("初回ログイン（アカウントに状態がない）なら、端末の状態と記録をすべて送る", () => {
    const logs = [makeLog(), makeLog()];
    const local = makeState({ lamps: 60, totalLampsEarned: 60, studyLogs: logs });
    const plan = planSync({ local, localSubjects: SUBJECTS, remote: null, remoteLogs: [], baseSubjects: null });
    expect(plan.snapshotChanged).toBe(true);
    expect(plan.snapshot).toEqual({ progress: toProgress(local), subjects: SUBJECTS });
    expect(plan.logsToUpload).toEqual(logs);
    expect(plan.state).toEqual(local);
  });

  it("別の端末で進めた続きを取り込み、ログイン前の記録は送る", () => {
    const sent = makeLog();
    const before = makeLog();
    const local = makeState({ lamps: 25, totalLampsEarned: 25, studyLogs: [before] });
    const remoteProgress = toProgress(
      makeState({ lamps: 10, totalLampsEarned: 70, worldDay: 3, unlockedArchives: ["c1-d1"] }),
    );
    const plan = planSync({
      local,
      localSubjects: SUBJECTS,
      remote: { progress: remoteProgress, subjects: SUBJECTS },
      remoteLogs: [sent],
      baseSubjects: null,
    });
    expect(plan.state.worldDay).toBe(3);
    expect(plan.state.lamps).toBe(10);
    expect(plan.state.studyLogs.map((l) => l.id)).toEqual([before.id, sent.id]);
    expect(plan.logsToUpload).toEqual([before]);
  });

  it("端末とアカウントが同じなら、何も送らない", () => {
    const log = makeLog();
    const local = makeState({ studyLogs: [log] });
    const plan = planSync({
      local,
      localSubjects: SUBJECTS,
      remote: { progress: toProgress(local), subjects: SUBJECTS },
      remoteLogs: [{ ...log }],
      baseSubjects: SUBJECTS,
    });
    expect(plan.snapshotChanged).toBe(false);
    expect(plan.logsToUpload).toEqual([]);
  });

  it("端末で残した一言は、アカウントの記録に足りなければ送る", () => {
    const log = makeLog();
    const local = makeState({ studyLogs: [{ ...log, reflection: "雪を眺めた。" }] });
    const plan = planSync({
      local,
      localSubjects: SUBJECTS,
      remote: { progress: toProgress(local), subjects: SUBJECTS },
      remoteLogs: [log],
      baseSubjects: SUBJECTS,
    });
    expect(plan.logsToUpload).toEqual([{ ...log, reflection: "雪を眺めた。" }]);
  });

  it("同じ名前に寄せた科目の記録は、科目 ID を付け替えて送り直す", () => {
    const log = makeLog({ subjectId: "phys-a" });
    const remoteSubjects = [...SUBJECTS, { id: "phys-b", name: "物理" }];
    const local = makeState({ studyLogs: [log] });
    const plan = planSync({
      local,
      localSubjects: [...SUBJECTS, { id: "phys-a", name: "物理" }],
      remote: { progress: toProgress(local), subjects: remoteSubjects },
      remoteLogs: [log],
      baseSubjects: null,
    });
    expect(plan.state.studyLogs[0].subjectId).toBe("phys-b");
    expect(plan.logsToUpload).toEqual([{ ...log, subjectId: "phys-b" }]);
  });
});
