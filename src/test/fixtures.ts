import { createInitialGameState } from "@/features/game/gameReducer";
import type { GameState, StudyLog } from "@/types";

let seq = 0;

/** テスト用の学習記録。必要な項目だけ上書きする */
export function makeLog(overrides: Partial<StudyLog> = {}): StudyLog {
  seq += 1;
  return {
    id: `log-${seq}`,
    date: "2026-12-01",
    startedAt: "2026-12-01T10:00:00.000Z",
    endedAt: "2026-12-01T10:25:00.000Z",
    subjectId: "math",
    mode: "ritsudo",
    minutes: 25,
    completed: true,
    resonance: false,
    lampsEarned: 30,
    ...overrides,
  };
}

export function makeState(overrides: Partial<GameState> = {}): GameState {
  return { ...createInitialGameState(), ...overrides };
}
