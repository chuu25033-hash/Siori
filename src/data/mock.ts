// Phase 1 の静的モック。Phase 2 でセッション履歴からの計算に置き換える
export const MOCK_PROGRESS = {
  titleName: "旅の人",
  stayDay: 1,
  inWorldDate: { month: 6, day: 21 },
  akariBalance: 0,
} as const;

export const MOCK_SUBJECTS = [
  { id: "mock-math", name: "数学", resonance: true },
  { id: "mock-english", name: "英語", resonance: false },
  { id: "mock-physics", name: "物理", resonance: false },
] as const;
