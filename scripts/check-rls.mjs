// RLS（Row Level Security）が効いているかを、本番の Supabase に対して確かめる（CLAUDE.md §5.8）。
//
//   node --env-file=.env.local scripts/check-rls.mjs
//
// 1. 未ログイン（匿名）：どの行も読めず、書き込みも拒まれること
// 2. ログイン中（RLS_EMAIL / RLS_PASSWORD を与えたときだけ）：
//    自分の行しか返らず、他人の user_id での書き込みや、自分の行を他人のものに付け替える更新が拒まれること
//
// どの検査も「拒まれる書き込み」しか試さないので、RLS が正しく効いていればデータは一切変わらない。
// 鍵は publishable key だけを使う（service_role は RLS を素通りするので使わない）。値は表示しない。
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL と NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY を与えてください（--env-file=.env.local）");
  process.exit(2);
}

const RLS_DENIED = "42501";
const results = [];
const check = (name, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};

/**
 * 応答が DB（PostgREST）まで届いたか。Supabase が休止中・通信できないときは HTML や 5xx が返り、
 * それを「拒まれた」「書き込めた」のどちらとも数えてはいけないので、検査をそこで止める
 */
function reached(response) {
  if (response.status >= 500 || (response.error && !response.error.code)) {
    console.error(`\nDB まで届きませんでした（HTTP ${response.status}）。Supabase のプロジェクトが休止していないか確かめてください。`);
    process.exit(3);
  }
  return response;
}
/** 書き込みが RLS で拒まれたか */
const denied = (response) => response.error?.code === RLS_DENIED;
const deniedDetail = (response) => response.error?.code ?? `HTTP ${response.status}・書き込めてしまった`;

const strangerId = randomUUID();
const now = new Date().toISOString();
const forgedLog = (userId) => ({
  user_id: userId,
  id: `rls-check-${randomUUID()}`,
  date: now.slice(0, 10),
  started_at: now,
  ended_at: now,
  subject_id: null,
  mode: "mukyu",
  minutes: 1,
  completed: false,
  resonance: false,
  lamps_earned: 1,
  reflection: null,
});
const forgedState = (userId) => ({
  user_id: userId,
  lamps: 999,
  total_lamps_earned: 999,
  chapter: 1,
  world_day: 1,
});

async function checkAnonymous() {
  const anon = createClient(url, key, { auth: { persistSession: false } });
  for (const table of ["study_logs", "game_states"]) {
    const { data, error } = reached(await anon.from(table).select("user_id").limit(5));
    // 行が0件で返る（RLS で隠れる）か、権限ごと拒まれるかのどちらかなら見えていない
    const hidden = error ? error.code === RLS_DENIED : data.length === 0;
    check(`匿名では ${table} の行が一つも見えない`, hidden, error ? error.code : `${data.length} 行`);
  }
  const log = reached(await anon.from("study_logs").insert(forgedLog(strangerId)));
  check("匿名では study_logs に書き込めない", denied(log), deniedDetail(log));
  const state = reached(await anon.from("game_states").insert(forgedState(strangerId)));
  check("匿名では game_states に書き込めない", denied(state), deniedDetail(state));
}

async function checkSignedIn(email, password) {
  const client = createClient(url, key, { auth: { persistSession: false } });
  const { data: auth, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !auth.user) {
    check("検査用アカウントでログインできる", false, error?.message ?? "user なし");
    return;
  }
  const me = auth.user.id;

  // user_id で絞らずに全件を求めても、自分の行しか返らないこと
  for (const table of ["study_logs", "game_states"]) {
    const { data, error: e } = reached(await client.from(table).select("user_id"));
    const others = (data ?? []).filter((row) => row.user_id !== me).length;
    check(`ログイン中も ${table} は自分の行だけが返る`, !e && others === 0, e ? e.code : `全 ${data.length} 行・他人 ${others} 行`);
  }

  const log = reached(await client.from("study_logs").insert(forgedLog(strangerId)));
  check("他人の user_id で study_logs に書き込めない", denied(log), deniedDetail(log));
  const state = reached(await client.from("game_states").insert(forgedState(strangerId)));
  check("他人の user_id で game_states に書き込めない", denied(state), deniedDetail(state));

  // 自分の行を他人のものへ付け替える更新は、with check で拒まれること（拒まれるので自分の行も変わらない）
  const { data: own } = await client.from("game_states").select("user_id").eq("user_id", me).maybeSingle();
  if (own) {
    const moved = reached(await client.from("game_states").update({ user_id: strangerId }).eq("user_id", me).select());
    check("自分の行を他人の user_id に付け替えられない", denied(moved), deniedDetail(moved));
  } else {
    console.log("SKIP  付け替えの検査（このアカウントにはまだ game_states の行がない）");
  }
  await client.auth.signOut();
}

await checkAnonymous();
const { RLS_EMAIL, RLS_PASSWORD } = process.env;
if (RLS_EMAIL && RLS_PASSWORD) await checkSignedIn(RLS_EMAIL, RLS_PASSWORD);
else console.log("SKIP  ログイン中の検査（RLS_EMAIL と RLS_PASSWORD を与えると行う）");

const failed = results.filter((ok) => !ok).length;
console.log(failed === 0 ? `\nすべて通りました（${results.length} 件）` : `\n${failed} 件が通りませんでした`);
process.exit(failed === 0 ? 0 : 1);
