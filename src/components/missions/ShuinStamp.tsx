/** 朱印。受け取った瞬間に静かに押される（省電力時は fade-in が即時になり、静的に表示される） */
export function ShuinStamp() {
  return (
    <span
      role="img"
      aria-label="受け取り済み"
      className="fade-in grid size-11 -rotate-6 place-items-center rounded-sm border-2 border-shu/80 font-serif text-sm text-shu/90"
    >
      務
    </span>
  );
}
