import { LAMP_COST_PER_DAY } from "@/data/balance";
import { DEFAULT_SUBJECTS } from "@/data/subjects";
import { archiveId } from "@/data/archives";
import { calcLamps } from "@/features/lamps/calcLamps";
import { addDays, parseDateKey } from "@/lib/date";
import type { DateKey, GameState, StudyLog } from "@/types";

/** 見本の記録：何日前に、どの科目を、何分、どんな一言とともに */
const SAMPLE: { daysAgo: number; subject: number; minutes: number; completed: boolean; reflection?: string }[] = [
  { daysAgo: 13, subject: 0, minutes: 25, completed: true, reflection: "漸化式の形が見えるまで、ずっと眺めていた。" },
  { daysAgo: 12, subject: 1, minutes: 40, completed: false },
  { daysAgo: 10, subject: 2, minutes: 25, completed: true, reflection: "一文を三回読んで、ようやく筆者の迷いが分かった気がする。" },
  { daysAgo: 9, subject: 0, minutes: 50, completed: false },
  { daysAgo: 7, subject: 3, minutes: 25, completed: true },
  { daysAgo: 6, subject: 1, minutes: 25, completed: true, reflection: "単語は覚えられなかったけれど、例文の情景は好きだった。" },
  { daysAgo: 4, subject: 0, minutes: 35, completed: false },
  { daysAgo: 3, subject: 2, minutes: 25, completed: true },
  { daysAgo: 1, subject: 3, minutes: 45, completed: false, reflection: "なぜ空が青いのか、説明の途中で手が止まった。それもいい。" },
];

/** 暦を何日めくった状態で始めるか（十二月五日の記録まで届いている） */
const SEED_WORLD_DAY = 5;
const SEED_HOUR = 20;

/** ゲスト体験用のゲーム状態。今日を基準に過去の実日付へ記録を並べる */
export function createGuestSeed(today: DateKey): GameState {
  const studyLogs: StudyLog[] = SAMPLE.map((s, i) => {
    const date = addDays(today, -s.daysAgo);
    const started = parseDateKey(date);
    started.setHours(SEED_HOUR, 0, 0, 0);
    const ended = new Date(started.getTime() + s.minutes * 60_000);
    return {
      id: `guest-${i}`,
      date,
      startedAt: started.toISOString(),
      endedAt: ended.toISOString(),
      subjectId: DEFAULT_SUBJECTS[s.subject].id,
      mode: s.completed ? "ritsudo" : "mukyu",
      minutes: s.minutes,
      completed: s.completed,
      resonance: false,
      lampsEarned: calcLamps(s.minutes, false, s.completed).total,
      reflection: s.reflection,
    };
  });
  const earned = studyLogs.reduce((sum, log) => sum + log.lampsEarned, 0);
  return {
    lamps: earned - (SEED_WORLD_DAY - 1) * LAMP_COST_PER_DAY,
    totalLampsEarned: earned,
    chapter: 1,
    worldDay: SEED_WORLD_DAY,
    studyLogs,
    unlockedArchives: [archiveId(1, 1), archiveId(1, 5)],
    readArchives: [archiveId(1, 1)],
    completedMissions: [],
  };
}
