import { FrostCanvas } from "@/components/canvas/FrostCanvas";
import { Lantern } from "@/components/canvas/Lantern";

/**
 * 室内から木の窓枠越しに冬の白夜を見る構図。寸法は scenery.css の --lintel-h / --sill-h / --post-w で決める。
 * ガラスには霜と結露、窓枠には月光側の冷たいリムライトとランタン側の暖かいリムライトを入れる。
 * 影・光のにじみは静止要素だけに掛け、動くのはランタンの炎の揺らぎのみ。
 */
export function WindowFrame() {
  return (
    <>
      <div className="sc-glass absolute">
        <div className="sc-condensation absolute inset-0" />
        <div className="sc-glass-sheen absolute inset-0" />
        <FrostCanvas />
      </div>
      <div className="sc-muntin sc-muntin-left absolute" />
      <div className="sc-muntin sc-muntin-right absolute" />
      <div className="sc-post sc-post-left absolute" />
      <div className="sc-post sc-post-right absolute" />
      <div className="sc-lintel absolute" />
      <div className="sc-sill absolute" />
      <div className="sc-rim-cool absolute" />
      <div className="sc-rim-warm absolute" />
      <Lantern />
    </>
  );
}
