// 保存済みテーマ・省電力設定を描画前に <html> へ適用し、ちらつきを防ぐ
const script = `(() => {
  try {
    const s = JSON.parse(localStorage.getItem("shiori:v1:settings") || "null");
    const theme = s ? s.theme : "system";
    const dark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    const root = document.documentElement;
    root.classList.toggle("dark", dark);
    root.dataset.powerSaving = String(s ? s.powerSaving : matchMedia("(prefers-reduced-motion: reduce)").matches);
  } catch {}
})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
