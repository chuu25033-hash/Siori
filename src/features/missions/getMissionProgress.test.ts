import { describe, expect, it } from "vitest";
import { MISSIONS } from "@/data/missions";
import { makeLog, makeState } from "@/test/fixtures";
import type { Mission, MissionGoal } from "@/types";
import { getMissionProgress } from "./getMissionProgress";

const mission = (goal: MissionGoal): Mission => ({ id: "test", title: "", note: "", rewardLamps: 10, goal });

describe("getMissionProgress", () => {
  it("条件に届くまでは pending", () => {
    const state = makeState({ studyLogs: [makeLog()] });
    expect(getMissionProgress(mission({ type: "totalMinutes", minutes: 60 }), state)).toEqual({
      current: 25,
      target: 60,
      unit: "分",
      status: "pending",
    });
  });

  it("届いたら ready。表示上の current は target で止める", () => {
    const state = makeState({ studyLogs: [makeLog({ minutes: 50 }), makeLog({ minutes: 50 })] });
    expect(getMissionProgress(mission({ type: "totalMinutes", minutes: 60 }), state)).toMatchObject({
      current: 60,
      status: "ready",
    });
  });

  it("受け取り済みなら sealed", () => {
    const state = makeState({ studyLogs: [makeLog()], completedMissions: ["test"] });
    expect(getMissionProgress(mission({ type: "sessions", count: 1 }), state).status).toBe("sealed");
  });

  it("各条件を学習記録とゲーム状態から数える", () => {
    const state = makeState({
      worldDay: 3,
      studyLogs: [
        makeLog({ date: "2026-12-01", mode: "ritsudo", completed: true, reflection: "一" }),
        makeLog({ date: "2026-12-01", mode: "ritsudo", completed: false }),
        makeLog({ date: "2026-12-02", mode: "mukyu", completed: false, reflection: " " }),
      ],
    });
    const LARGE = 99;
    const current = (goal: MissionGoal) => getMissionProgress(mission(goal), state).current;
    expect(current({ type: "sessions", count: LARGE })).toBe(3);
    expect(current({ type: "reflections", count: LARGE })).toBe(1);
    expect(current({ type: "studyDays", count: LARGE })).toBe(2);
    expect(current({ type: "mukyuSessions", count: LARGE })).toBe(1);
    expect(current({ type: "ritsudoCompleted", count: LARGE })).toBe(1);
    expect(current({ type: "daysAdvanced", count: LARGE })).toBe(2);
  });

  it("はじめの状態では、どのお務めもまだ受け取れない", () => {
    const state = makeState();
    for (const m of MISSIONS) expect(getMissionProgress(m, state).status).toBe("pending");
  });

  it("お務めの ID は重複しない", () => {
    expect(new Set(MISSIONS.map((m) => m.id)).size).toBe(MISSIONS.length);
  });
});
