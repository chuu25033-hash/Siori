import type { ChapterId } from "@/types";

// Phase 1 の静的モック。Phase 2 でセッション履歴からの計算に置き換える
export const MOCK_PROGRESS: {
  chapter: ChapterId;
  titleName: string;
  stayDay: number;
  inWorldDate: { month: number; day: number };
  akariBalance: number;
} = {
  chapter: 1,
  titleName: "旅の人",
  stayDay: 1,
  inWorldDate: { month: 6, day: 21 },
  akariBalance: 0,
};

export const MOCK_SUBJECTS = [
  { id: "mock-math", name: "数学", resonance: true },
  { id: "mock-english", name: "英語", resonance: false },
  { id: "mock-physics", name: "物理", resonance: false },
] as const;
