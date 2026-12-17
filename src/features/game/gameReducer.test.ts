import { describe, expect, it } from "vitest";
import { archiveId } from "@/data/archives";
import { DAYS_IN_DECEMBER, LAMP_COST_PER_DAY, MAX_CHAPTER, MAX_REFLECTION_LENGTH } from "@/data/balance";
import { makeLog, makeState } from "@/test/fixtures";
import {
  canAdvanceDay,
  createInitialGameState,
  daysAdvanced,
  gameReducer,
  getAdvanceOutcome,
  isGameState,
  isStudyLog,
  mergeStudyLogs,
} from "./gameReducer";

describe("createInitialGameState", () => {
  it("第一章の十二月一日から、灯ゼロで始まる", () => {
    expect(createInitialGameState()).toMatchObject({ lamps: 0, totalLampsEarned: 0, chapter: 1, worldDay: 1 });
  });

  it("十二月一日の記録は最初から解放されている", () => {
    expect(createInitialGameState().unlockedArchives).toEqual([archiveId(1, 1)]);
  });
});

describe("advanceDay", () => {
  it("灯が足りなければ何も変わらない", () => {
    const state = makeState({ lamps: LAMP_COST_PER_DAY - 1 });
    expect(canAdvanceDay(state)).toBe(false);
    expect(gameReducer(state, { type: "advanceDay" })).toBe(state);
  });

  it("灯を消費して一日進む（累計の灯は減らない）", () => {
    const state = makeState({ lamps: LAMP_COST_PER_DAY + 4, totalLampsEarned: 100 });
    const next = gameReducer(state, { type: "advanceDay" });
    expect(next).toMatchObject({ lamps: 4, totalLampsEarned: 100, chapter: 1, worldDay: 2 });
    expect(next.unlockedArchives).toEqual(state.unlockedArchives);
  });

  it("解放日に着くと記録が解放される", () => {
    const state = makeState({ lamps: LAMP_COST_PER_DAY, worldDay: 4 });
    expect(getAdvanceOutcome(state)).toEqual({ chapter: 1, day: 5, looped: false, archiveId: archiveId(1, 5) });
    expect(gameReducer(state, { type: "advanceDay" }).unlockedArchives).toContain(archiveId(1, 5));
  });

  it("十二月三十一日の次は、次の章の十二月一日に巻き戻る", () => {
    const state = makeState({ lamps: LAMP_COST_PER_DAY, worldDay: DAYS_IN_DECEMBER });
    expect(getAdvanceOutcome(state)).toEqual({ chapter: 2, day: 1, looped: true, archiveId: archiveId(2, 1) });
    const next = gameReducer(state, { type: "advanceDay" });
    expect(next).toMatchObject({ chapter: 2, worldDay: 1, lamps: 0 });
    expect(next.unlockedArchives).toContain(archiveId(2, 1));
  });

  it("最後の章の三十一日の先は、同じ章の一日へ戻る", () => {
    const state = makeState({ lamps: LAMP_COST_PER_DAY, chapter: MAX_CHAPTER, worldDay: DAYS_IN_DECEMBER });
    expect(gameReducer(state, { type: "advanceDay" })).toMatchObject({ chapter: MAX_CHAPTER, worldDay: 1 });
  });

  it("記録が用意されていない章の解放日では、何も解放しない", () => {
    const state = makeState({ lamps: LAMP_COST_PER_DAY, chapter: MAX_CHAPTER, worldDay: 4 });
    expect(getAdvanceOutcome(state).archiveId).toBeNull();
  });

  it("すでに解放済みの記録は重複させない", () => {
    const id = archiveId(1, 5);
    const state = makeState({ lamps: LAMP_COST_PER_DAY, worldDay: 4, unlockedArchives: [archiveId(1, 1), id] });
    const next = gameReducer(state, { type: "advanceDay" });
    expect(next.unlockedArchives.filter((x) => x === id)).toHaveLength(1);
  });

  it("一周ぶん進めると、第一章の7話がすべて解放されて第二章に入る", () => {
    let state = makeState({ lamps: LAMP_COST_PER_DAY * DAYS_IN_DECEMBER });
    for (let i = 0; i < DAYS_IN_DECEMBER; i += 1) state = gameReducer(state, { type: "advanceDay" });
    expect(state).toMatchObject({ chapter: 2, worldDay: 1, lamps: 0 });
    expect(state.unlockedArchives.filter((id) => id.startsWith("c1-"))).toHaveLength(7);
    expect(daysAdvanced(state)).toBe(DAYS_IN_DECEMBER);
  });
});

describe("daysAdvanced", () => {
  it("章と日から、暦をめくった回数を求める", () => {
    expect(daysAdvanced(makeState())).toBe(0);
    expect(daysAdvanced(makeState({ worldDay: 10 }))).toBe(9);
    expect(daysAdvanced(makeState({ chapter: 3, worldDay: 2 }))).toBe(DAYS_IN_DECEMBER * 2 + 1);
  });
});

describe("灯を得る操作", () => {
  it("学習記録を足し、灯と累計の灯を増やす", () => {
    const log = makeLog({ lampsEarned: 12 });
    const next = gameReducer(makeState({ lamps: 3, totalLampsEarned: 50 }), { type: "recordSession", log });
    expect(next.studyLogs).toEqual([log]);
    expect(next).toMatchObject({ lamps: 15, totalLampsEarned: 62 });
  });

  it("テスト用の灯も累計に数える", () => {
    expect(gameReducer(makeState(), { type: "grantLamps", amount: 30 })).toMatchObject({
      lamps: 30,
      totalLampsEarned: 30,
    });
  });

  it("お務めの灯は一度だけ受け取れる", () => {
    const action = { type: "claimMission", missionId: "first-session", rewardLamps: 10 } as const;
    const once = gameReducer(makeState(), action);
    expect(once).toMatchObject({ lamps: 10, totalLampsEarned: 10, completedMissions: ["first-session"] });
    expect(gameReducer(once, action)).toBe(once);
  });
});

describe("setReflection", () => {
  const log = makeLog();
  const state = makeState({ studyLogs: [log, makeLog()] });

  it("前後の空白を除いて一言を残し、ほかの記録には触れない", () => {
    const next = gameReducer(state, { type: "setReflection", logId: log.id, reflection: "  積分の意味を考えた \n" });
    expect(next.studyLogs[0].reflection).toBe("積分の意味を考えた");
    expect(next.studyLogs[1]).toBe(state.studyLogs[1]);
  });

  it("空白だけなら一言なしにする", () => {
    const next = gameReducer(state, { type: "setReflection", logId: log.id, reflection: "   " });
    expect(next.studyLogs[0].reflection).toBeUndefined();
  });

  it("上限を超える一言は切り、制御文字は除く（画面の maxLength を経ない入力にも効かせる）", () => {
    const long = "灯".repeat(MAX_REFLECTION_LENGTH + 10);
    const next = gameReducer(state, { type: "setReflection", logId: log.id, reflection: `\u0000${long}` });
    expect(next.studyLogs[0].reflection).toBe("灯".repeat(MAX_REFLECTION_LENGTH));
  });
});

describe("markArchiveRead", () => {
  it("既読は重複させない", () => {
    const action = { type: "markArchiveRead", archiveId: archiveId(1, 1) } as const;
    expect(gameReducer(gameReducer(makeState(), action), action).readArchives).toEqual([archiveId(1, 1)]);
  });
});

describe("isGameState", () => {
  it("正しい形を受け入れる", () => {
    expect(isGameState(createInitialGameState())).toBe(true);
  });

  it.each([null, undefined, 42, "game", {}, { ...createInitialGameState(), studyLogs: null }])(
    "壊れたデータを退ける (%#)",
    (value) => {
      expect(isGameState(value)).toBe(false);
    },
  );

  it("学習記録を含む正しい形を受け入れる", () => {
    expect(isGameState(makeState({ studyLogs: [makeLog(), makeLog({ reflection: "雪" })] }))).toBe(true);
  });

  it.each([
    ["灯が負", { lamps: -1 }],
    ["灯が小数", { lamps: 1.5 }],
    ["灯が NaN", { totalLampsEarned: Number.NaN }],
    ["章が範囲外", { chapter: 6 }],
    ["日付が範囲外", { worldDay: 0 }],
    ["解放済みに文字列以外", { unlockedArchives: [1] }],
  ])("書き換えられた値を退ける：%s", (_, patch) => {
    expect(isGameState({ ...createInitialGameState(), ...patch })).toBe(false);
  });

  it.each([
    ["null の記録", null],
    ["ID がない", { ...makeLog(), id: undefined }],
    ["日付の形が違う", makeLog({ date: "12/01" })],
    ["モードが不明", { ...makeLog(), mode: "turbo" }],
    ["分数が負", makeLog({ minutes: -5 })],
    ["一言が文字列でない", { ...makeLog(), reflection: { html: "<b>" } }],
  ])("学習記録の中身が壊れていれば退ける：%s", (_, log) => {
    expect(isGameState({ ...createInitialGameState(), studyLogs: [log] })).toBe(false);
  });
});

describe("isStudyLog", () => {
  it("一言のない記録も受け入れる", () => {
    expect(isStudyLog(makeLog())).toBe(true);
  });
});

describe("mergeStudyLogs / mergeLogs", () => {
  it("別の端末の記録を加え、灯の残高は変えない", () => {
    const local = makeLog({ id: "a" });
    const remote = makeLog({ id: "b", lampsEarned: 40 });
    const state = makeState({ studyLogs: [local], lamps: 10, totalLampsEarned: 10 });
    const next = gameReducer(state, { type: "mergeLogs", logs: [remote] });
    expect(next.studyLogs.map((l) => l.id)).toEqual(["a", "b"]);
    expect(next.lamps).toBe(10);
    expect(next.totalLampsEarned).toBe(10);
  });

  it("同じ ID は端末側を優先し、重ねない", () => {
    const local = makeLog({ id: "a", minutes: 25 });
    expect(mergeStudyLogs([local], [{ ...local, minutes: 99 }])).toEqual([local]);
  });

  it("端末側に一言がなければ、届いた一言を添える", () => {
    const local = makeLog({ id: "a" });
    const merged = mergeStudyLogs([local], [{ ...local, reflection: "眺めていた。" }]);
    expect(merged[0].reflection).toBe("眺めていた。");
  });

  it("変化がなければ同じ状態を返す（無駄な保存をしない）", () => {
    const local = makeLog({ id: "a" });
    const state = makeState({ studyLogs: [local] });
    expect(gameReducer(state, { type: "mergeLogs", logs: [local] })).toBe(state);
  });
});
