import type { Mission } from "@/types";

/** 静かな日課。成果ではなく「机に向かったこと」を数える（CLAUDE.md §3.5） */
export const MISSIONS: readonly Mission[] = [
  {
    id: "first-session",
    title: "はじめて、机に向かう",
    note: "一度、計測を終えてみる",
    rewardLamps: 10,
    goal: { type: "sessions", count: 1 },
  },
  {
    id: "first-reflection",
    title: "立ち止まって考えたことを、一行残す",
    note: "リザルトで一言メモを綴る",
    rewardLamps: 10,
    goal: { type: "reflections", count: 1 },
  },
  {
    id: "first-advance",
    title: "はじめて灯をともして、翌日へ",
    note: "窓辺で暦を一日めくる",
    rewardLamps: 10,
    goal: { type: "daysAdvanced", count: 1 },
  },
  {
    id: "first-mukyu",
    title: "区切らずに、考えてみる",
    note: "無窮で一度計測する",
    rewardLamps: 10,
    goal: { type: "mukyuSessions", count: 1 },
  },
  {
    id: "first-ritsudo",
    title: "律動の一区切りを、最後まで",
    note: "律動の集中を一度務める",
    rewardLamps: 15,
    goal: { type: "ritsudoCompleted", count: 1 },
  },
  {
    id: "total-60",
    title: "積み重ねが、一時間に届く",
    note: "これまでの学習時間が六十分に",
    rewardLamps: 20,
    goal: { type: "totalMinutes", minutes: 60 },
  },
  {
    id: "days-3",
    title: "三つの別々の日に、机に向かう",
    note: "続けていなくてもかまわない",
    rewardLamps: 30,
    goal: { type: "studyDays", count: 3 },
  },
  {
    id: "reflections-5",
    title: "五つの一言を、残す",
    note: "ふりかえりのメモが五つに",
    rewardLamps: 30,
    goal: { type: "reflections", count: 5 },
  },
  {
    id: "total-300",
    title: "積み重ねが、五時間に届く",
    note: "これまでの学習時間が三百分に",
    rewardLamps: 40,
    goal: { type: "totalMinutes", minutes: 300 },
  },
  {
    id: "days-7",
    title: "七つの別々の日に、机に向かう",
    note: "ひと月のどこかで、七日ぶん",
    rewardLamps: 60,
    goal: { type: "studyDays", count: 7 },
  },
  {
    id: "total-1200",
    title: "積み重ねが、二十時間に届く",
    note: "これまでの学習時間が千二百分に",
    rewardLamps: 80,
    goal: { type: "totalMinutes", minutes: 1200 },
  },
];
