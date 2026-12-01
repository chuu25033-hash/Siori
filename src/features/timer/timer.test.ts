import { describe, expect, it } from "vitest";
import { RITSUDO } from "@/data/balance";
import {
  displaySeconds,
  elapsedMs,
  focusMinutes,
  formatClock,
  isActiveTimer,
  isPhaseOver,
  pauseTimer,
  phaseDurationMs,
  resumeTimer,
  startBreak,
  startTimer,
} from "./timer";

const T0 = 1_800_000_000_000;
const MIN = 60_000;

describe("律動の集中", () => {
  const timer = startTimer("ritsudo", "math", false, T0);

  it("開始直後は25分ちょうどを示す", () => {
    expect(displaySeconds(timer, T0)).toBe(RITSUDO.focusMinutes * 60);
    expect(isPhaseOver(timer, T0)).toBe(false);
  });

  it("残り秒数は切り上げで数える", () => {
    expect(displaySeconds(timer, T0 + 500)).toBe(RITSUDO.focusMinutes * 60);
    expect(displaySeconds(timer, T0 + 1000)).toBe(RITSUDO.focusMinutes * 60 - 1);
  });

  it("経過は開始時刻のタイムスタンプから求め、分は切り捨てる", () => {
    expect(elapsedMs(timer, T0 + 7 * MIN)).toBe(7 * MIN);
    expect(focusMinutes(timer, T0 + 7 * MIN + 59_999)).toBe(7);
  });

  it("25分を過ぎると区切りが終わり、集中分数は25分を超えない", () => {
    const later = T0 + 40 * MIN;
    expect(isPhaseOver(timer, later)).toBe(true);
    expect(displaySeconds(timer, later)).toBe(0);
    expect(focusMinutes(timer, later)).toBe(RITSUDO.focusMinutes);
  });

  it("端末の時計が戻っても経過はマイナスにならない", () => {
    expect(elapsedMs(timer, T0 - MIN)).toBe(0);
  });
});

describe("一息つく / 続ける", () => {
  it("一時停止中は経過が止まり、再開後は止めていた時間を差し引く", () => {
    const paused = pauseTimer(startTimer("ritsudo", null, false, T0), T0 + 5 * MIN);
    expect(elapsedMs(paused, T0 + 60 * MIN)).toBe(5 * MIN);

    const resumed = resumeTimer(paused, T0 + 15 * MIN);
    expect(resumed.pausedAt).toBeNull();
    expect(resumed.pausedMs).toBe(10 * MIN);
    expect(elapsedMs(resumed, T0 + 18 * MIN)).toBe(8 * MIN);
  });

  it("二重に止めても、止めた時刻は最初のまま", () => {
    const paused = pauseTimer(startTimer("ritsudo", null, false, T0), T0 + MIN);
    expect(pauseTimer(paused, T0 + 2 * MIN)).toBe(paused);
  });

  it("動いているタイマーを再開しても何も変わらない", () => {
    const timer = startTimer("ritsudo", null, false, T0);
    expect(resumeTimer(timer, T0 + MIN)).toBe(timer);
  });
});

describe("休憩", () => {
  it("区切りごとに短い休憩、4区切りごとに長い休憩", () => {
    let timer = startTimer("ritsudo", null, false, T0);
    const phases: string[] = [];
    for (let i = 0; i < RITSUDO.cyclesBeforeLongBreak * 2; i += 1) {
      timer = startBreak(timer, T0);
      phases.push(timer.phase);
    }
    expect(phases).toEqual(["break", "break", "break", "longBreak", "break", "break", "break", "longBreak"]);
  });

  it("休憩に入ると経過と一時停止をリセットする", () => {
    const paused = pauseTimer(startTimer("ritsudo", null, false, T0), T0 + MIN);
    const onBreak = startBreak(paused, T0 + 30 * MIN);
    expect(onBreak).toMatchObject({ phaseStartedAt: T0 + 30 * MIN, pausedAt: null, pausedMs: 0, cycleCount: 1 });
    expect(phaseDurationMs(onBreak)).toBe(RITSUDO.breakMinutes * MIN);
  });
});

describe("無窮", () => {
  const timer = startTimer("mukyu", null, false, T0);

  it("終わりがなく、経過を数える", () => {
    expect(phaseDurationMs(timer)).toBe(Number.POSITIVE_INFINITY);
    expect(isPhaseOver(timer, T0 + 600 * MIN)).toBe(false);
    expect(displaySeconds(timer, T0 + 90_500)).toBe(90);
    expect(focusMinutes(timer, T0 + 125 * MIN)).toBe(125);
  });
});

describe("formatClock", () => {
  it.each([
    [0, "00:00"],
    [59, "00:59"],
    [25 * 60, "25:00"],
    [3600, "1:00:00"],
    [3600 + 61, "1:01:01"],
  ])("%i 秒 → %s", (seconds, expected) => {
    expect(formatClock(seconds)).toBe(expected);
  });
});

describe("isActiveTimer", () => {
  it("復元したデータの形を確かめる", () => {
    expect(isActiveTimer(startTimer("mukyu", null, true, T0))).toBe(true);
    expect(isActiveTimer({ mode: "pomodoro", phaseStartedAt: 0, sessionStartedAt: 0, pausedMs: 0 })).toBe(false);
    expect(isActiveTimer(null)).toBe(false);
  });
});
