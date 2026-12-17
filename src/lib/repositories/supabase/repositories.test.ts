import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { MAX_REFLECTION_LENGTH } from "@/data/balance";
import { toGameStateRow } from "@/lib/repositories/gameStateRow";
import { toStudyLogRow } from "@/lib/repositories/studyLogRow";
import { createSupabaseGameStateRepository } from "@/lib/repositories/supabase/gameStateRepository";
import { createSupabaseStudyLogRepository } from "@/lib/repositories/supabase/studyLogRepository";
import { makeLog } from "@/test/fixtures";
import type { CloudSnapshot } from "@/types";

const USER = "00000000-0000-0000-0000-000000000001";

type Call = { method: string; args: unknown[] };
type Response = { data: unknown; error: unknown };

/**
 * supabase-js のクエリビルダーを真似た偽物。呼ばれたメソッドと引数を記録し、await すると決めた応答を返す。
 * 通信せずに、Repository が「どのテーブルに・どの条件で・何を送るか」と「応答をどう受けるか」を確かめる
 */
function fakeSupabase(response: Response = { data: null, error: null }) {
  const calls: Call[] = [];
  const builder: Record<string, unknown> = {};
  for (const method of ["select", "eq", "upsert", "update", "maybeSingle"]) {
    builder[method] = (...args: unknown[]) => {
      calls.push({ method, args });
      return builder;
    };
  }
  builder.then = (resolve: (value: Response) => unknown) => Promise.resolve(response).then(resolve);
  const client = {
    from: (table: string) => {
      calls.push({ method: "from", args: [table] });
      return builder;
    },
  };
  return { client: client as unknown as SupabaseClient, calls };
}

const argsOf = (calls: Call[], method: string) => calls.filter((c) => c.method === method).map((c) => c.args);

const snapshot: CloudSnapshot = {
  progress: {
    lamps: 12,
    totalLampsEarned: 72,
    chapter: 1,
    worldDay: 3,
    unlockedArchives: ["c1-d01"],
    readArchives: [],
    completedMissions: ["first-session"],
  },
  subjects: [{ id: "math", name: "数学" }],
};

describe("StudyLogRepository（Supabase）", () => {
  it("list は study_logs から本人の行だけを求め、形の合わない行は捨てる", async () => {
    const good = toStudyLogRow(makeLog({ id: "a" }), USER);
    const { client, calls } = fakeSupabase({ data: [good, { ...good, id: "b", mode: "other" }, null], error: null });
    const logs = await createSupabaseStudyLogRepository(client).list(USER);
    expect(argsOf(calls, "from")).toEqual([["study_logs"]]);
    expect(argsOf(calls, "eq")).toEqual([["user_id", USER]]);
    expect(logs.map((l) => l.id)).toEqual(["a"]);
  });

  it("list は応答が空でも空の配列を返す", async () => {
    const { client } = fakeSupabase({ data: null, error: null });
    expect(await createSupabaseStudyLogRepository(client).list(USER)).toEqual([]);
  });

  it("save は (user_id, id) で upsert し、再送しても重ならない", async () => {
    const log = makeLog();
    const { client, calls } = fakeSupabase();
    await createSupabaseStudyLogRepository(client).save(USER, log);
    expect(argsOf(calls, "upsert")).toEqual([[toStudyLogRow(log, USER), { onConflict: "user_id,id" }]]);
  });

  it("saveMany は空なら通信しない", async () => {
    const { client, calls } = fakeSupabase();
    await createSupabaseStudyLogRepository(client).saveMany(USER, []);
    expect(calls).toEqual([]);
  });

  it("saveMany はまとめて一度に送る", async () => {
    const logs = [makeLog(), makeLog()];
    const { client, calls } = fakeSupabase();
    await createSupabaseStudyLogRepository(client).saveMany(USER, logs);
    const upserts = argsOf(calls, "upsert");
    expect(upserts).toHaveLength(1);
    expect(upserts[0][0]).toHaveLength(2);
  });

  it("setReflection は本人のその記録だけを、整えた一言で更新する", async () => {
    const { client, calls } = fakeSupabase();
    const long = `\u0007${"雪".repeat(MAX_REFLECTION_LENGTH + 5)}`;
    await createSupabaseStudyLogRepository(client).setReflection(USER, "log-x", long);
    expect(argsOf(calls, "update")).toEqual([[{ reflection: "雪".repeat(MAX_REFLECTION_LENGTH) }]]);
    expect(argsOf(calls, "eq")).toEqual([
      ["user_id", USER],
      ["id", "log-x"],
    ]);
  });

  it("setReflection は空白だけなら null にする", async () => {
    const { client, calls } = fakeSupabase();
    await createSupabaseStudyLogRepository(client).setReflection(USER, "log-x", "  ");
    expect(argsOf(calls, "update")).toEqual([[{ reflection: null }]]);
  });

  it("送る行の一言も上限で切る（DB の check 制約で記録ごと弾かれないように）", () => {
    const row = toStudyLogRow(makeLog({ reflection: "灯".repeat(MAX_REFLECTION_LENGTH + 1) }), USER);
    expect(Array.from(row.reflection ?? "")).toHaveLength(MAX_REFLECTION_LENGTH);
  });

  it("エラーが返れば投げる（呼び出し側が端末に残して流れを止めない）", async () => {
    const error = { message: "new row violates row-level security policy", code: "42501" };
    const { client } = fakeSupabase({ data: null, error });
    const repo = createSupabaseStudyLogRepository(client);
    await expect(repo.list(USER)).rejects.toBe(error);
    await expect(repo.save(USER, makeLog())).rejects.toBe(error);
  });
});

describe("GameStateRepository（Supabase）", () => {
  it("load は game_states から本人の1行を求め、CloudSnapshot に戻す", async () => {
    const { client, calls } = fakeSupabase({ data: toGameStateRow(snapshot, USER), error: null });
    const loaded = await createSupabaseGameStateRepository(client).load(USER);
    expect(argsOf(calls, "from")).toEqual([["game_states"]]);
    expect(argsOf(calls, "eq")).toEqual([["user_id", USER]]);
    expect(argsOf(calls, "maybeSingle")).toHaveLength(1);
    expect(loaded).toEqual(snapshot);
  });

  it("load はまだ行がなければ null（初回ログイン時の移行へ）", async () => {
    const { client } = fakeSupabase({ data: null, error: null });
    expect(await createSupabaseGameStateRepository(client).load(USER)).toBeNull();
  });

  it("load は形の合わない行なら投げ、端末の状態を上書きさせない", async () => {
    const { client } = fakeSupabase({ data: { ...toGameStateRow(snapshot, USER), chapter: 9 }, error: null });
    await expect(createSupabaseGameStateRepository(client).load(USER)).rejects.toThrow();
  });

  it("save は user_id で upsert し、更新時刻を添える", async () => {
    const { client, calls } = fakeSupabase();
    await createSupabaseGameStateRepository(client).save(USER, snapshot);
    const [[row, options]] = argsOf(calls, "upsert") as [[Record<string, unknown>, unknown]];
    expect(options).toEqual({ onConflict: "user_id" });
    expect(row).toMatchObject({ ...toGameStateRow(snapshot, USER) });
    expect(typeof row.updated_at).toBe("string");
  });

  it("エラーが返れば投げる", async () => {
    const error = { message: "permission denied", code: "42501" };
    const { client } = fakeSupabase({ data: null, error });
    await expect(createSupabaseGameStateRepository(client).save(USER, snapshot)).rejects.toBe(error);
  });
});
