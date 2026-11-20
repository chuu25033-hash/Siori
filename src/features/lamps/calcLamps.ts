import { LAMPS_PER_MINUTE, RESONANCE_MULTIPLIER, RITSUDO_COMPLETE_BONUS } from "@/data/balance";

export type LampBreakdown = {
  /** 費やした時間ぶん */
  base: number;
  /** 共鳴で増えたぶん */
  resonance: number;
  /** 律動を最後まで務めたぶん */
  completion: number;
  total: number;
};

export function calcLamps(minutes: number, resonance: boolean, completed: boolean): LampBreakdown {
  const base = Math.floor(minutes * LAMPS_PER_MINUTE);
  const withResonance = Math.floor(minutes * LAMPS_PER_MINUTE * (resonance ? RESONANCE_MULTIPLIER : 1));
  const completion = completed ? RITSUDO_COMPLETE_BONUS : 0;
  return { base, resonance: withResonance - base, completion, total: withResonance + completion };
}
