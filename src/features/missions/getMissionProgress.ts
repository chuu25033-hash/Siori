import { daysAdvanced } from "@/features/game/gameReducer";
import { studyDayCount, totalMinutes } from "@/features/study/summarize";
import type { GameState, Mission } from "@/types";

export type MissionStatus = "pending" | "ready" | "sealed";

export type MissionProgress = {
  current: number;
  target: number;
  unit: "回" | "分" | "日" | "つ";
  status: MissionStatus;
};

function measure(mission: Mission, state: GameState): Omit<MissionProgress, "status"> {
  const logs = state.studyLogs;
  const goal = mission.goal;
  switch (goal.type) {
    case "sessions":
      return { current: logs.length, target: goal.count, unit: "回" };
    case "totalMinutes":
      return { current: totalMinutes(logs), target: goal.minutes, unit: "分" };
    case "reflections":
      return { current: logs.filter((l) => l.reflection?.trim()).length, target: goal.count, unit: "つ" };
    case "studyDays":
      return { current: studyDayCount(logs), target: goal.count, unit: "日" };
    case "mukyuSessions":
      return { current: logs.filter((l) => l.mode === "mukyu").length, target: goal.count, unit: "回" };
    case "ritsudoCompleted":
      return { current: logs.filter((l) => l.mode === "ritsudo" && l.completed).length, target: goal.count, unit: "回" };
    case "daysAdvanced":
      return { current: daysAdvanced(state), target: goal.count, unit: "日" };
  }
}

export function getMissionProgress(mission: Mission, state: GameState): MissionProgress {
  const m = measure(mission, state);
  const current = Math.min(m.current, m.target);
  const status: MissionStatus = state.completedMissions.includes(mission.id)
    ? "sealed"
    : m.current >= m.target
      ? "ready"
      : "pending";
  return { ...m, current, status };
}
