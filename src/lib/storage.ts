const PREFIX = "shiori:v1:";

export const storageKey = (entity: string) => `${PREFIX}${entity}`;

// SSR 中やプライベートブラウズ等で localStorage が使えない場合に例外で落ちないようにする
export function readJson<T>(entity: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(storageKey(entity));
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeJson(entity: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey(entity), JSON.stringify(value));
  } catch {
    // 容量超過等は握りつぶす（設定が保存されないだけで動作は継続できる）
  }
}
