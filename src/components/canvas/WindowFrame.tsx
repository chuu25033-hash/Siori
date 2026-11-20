/**
 * 第3層：室内から木の窓枠越しに冬の夜を見る構図。窓台にはランタン（キャンドル）を置く。
 * 寸法は scenery.css の --lintel-h / --sill-h / --post-w で決める。
 * 影・光のにじみは静止要素だけに掛け、動くのは炎の揺らぎのみ。
 */
export function WindowFrame() {
  return (
    <>
      <div className="sc-frost absolute inset-0" />
      <div className="sc-muntin sc-muntin-left absolute" />
      <div className="sc-muntin sc-muntin-right absolute" />
      <div className="sc-post sc-post-left absolute" />
      <div className="sc-post sc-post-right absolute" />
      <div className="sc-lintel absolute" />
      <div className="sc-sill absolute" />
      <div className="sc-lantern-spill absolute inset-0" />
      <Lantern />
    </>
  );
}

function Lantern() {
  return (
    <svg className="sc-lantern absolute" viewBox="0 0 60 100" overflow="visible">
      {/* 吊り輪と屋根 */}
      <path className="sc-lantern-metal" d="M24 6 A6 6 0 0 1 36 6 L34 6 A4 4 0 0 0 26 6 Z" />
      <path className="sc-lantern-metal" d="M14 22 L30 10 L46 22 Z" />
      {/* 火屋（ガラス） */}
      <rect className="sc-lantern-glass" x={16} y={22} width={28} height={58} rx={2} />
      {/* キャンドルと炎 */}
      <rect className="sc-candle" x={25} y={58} width={10} height={20} rx={1.5} />
      <path className="sc-flame" d="M30 36 C35 44 35 52 30 57 C25 52 25 44 30 36 Z" />
      <path className="sc-flame-core" d="M30 46 C32 50 32 54 30 56 C28 54 28 50 30 46 Z" />
      {/* 枠 */}
      <path
        className="sc-lantern-metal"
        d="M14 22 L46 22 L46 80 L14 80 Z M17 25 L17 77 L43 77 L43 25 Z"
        fillRule="evenodd"
      />
      <rect className="sc-lantern-metal" x={29} y={22} width={2} height={14} />
      <rect className="sc-lantern-metal" x={11} y={80} width={38} height={6} rx={1} />
    </svg>
  );
}
