import { TeaSet } from "@/components/canvas/TeaSet";
import { WindChime } from "@/components/canvas/WindChime";
import { Eave } from "@/components/canvas/frame/Eave";
import { EngawaFloor } from "@/components/canvas/frame/EngawaFloor";
import { Susuki } from "@/components/canvas/frame/Susuki";

type ForegroundFrameProps = {
  isResting: boolean;
};

/**
 * 第3層：室内から開け放った障子と縁側越しに外を見る構図（CLAUDE.md §4.3.2）。
 * 外光に対して室内は暗く、柱・軒・桟は逆光のシルエットになる。
 * 寸法は scenery.css の --eave-h / --pillar-w / --shoji-w / --floor-h で決める。
 * 影・光のにじみはすべて静止要素に掛けている（動く風鈴・草には掛けない）。
 */
export function ForegroundFrame({ isResting }: ForegroundFrameProps) {
  return (
    <>
      {/* 縁側の先の庭に生えるススキ（板の間の縁の向こう側） */}
      <Susuki className="sc-grass-left" />
      <Susuki className="sc-grass-right -scale-x-100" />

      {/* 外光が透けて発光する障子と、そのにじみ */}
      <div className="sc-shoji-glow sc-shoji-glow-left absolute" />
      <div className="sc-shoji-glow sc-shoji-glow-right absolute" />
      <div className="sc-shoji-panel sc-shoji-left absolute" />
      <div className="sc-shoji-panel sc-shoji-right absolute" />

      {/* 逆光の柱 */}
      <div className="sc-pillar sc-pillar-left absolute" />
      <div className="sc-pillar sc-pillar-right absolute" />

      <EngawaFloor />
      <Eave />
      <WindChime />
      <TeaSet visible={isResting} />
    </>
  );
}
