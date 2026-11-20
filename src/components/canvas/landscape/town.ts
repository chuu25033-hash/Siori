/**
 * 山の麓の小さな集落。屋根に雪を載せた家々と、温かな窓明かり。
 */
import { polygon, seeded } from "@/components/canvas/landscape/random";

export type TownWindow = { x: number; y: number; w: number; h: number; dur: number; delay: number };

export type Town = {
  houses: string;
  roofSnow: string;
  /** 灯ったままの窓 */
  windows: TownWindow[];
  /** ごくゆっくり明滅する窓（ぼかしの層とは別の SVG に描く） */
  breathing: TownWindow[];
  /** 街灯 */
  lamps: { x: number; y: number }[];
};

export const TOWN = { from: 575, to: 1030, ground: 694, center: 800 } as const;

const BREATHE_RATIO = 0.18;

export function buildTown(seed: number): Town {
  const rng = seeded(seed);
  const houses: string[] = [];
  const roofSnow: string[] = [];
  const windows: TownWindow[] = [];
  const breathing: TownWindow[] = [];
  const lamps: { x: number; y: number }[] = [];

  for (let x = TOWN.from; x < TOWN.to; ) {
    // 中心ほど家が大きく密に、外れほど小さく疎らにする
    const nearCenter = 1 - Math.min(1, Math.abs(x - TOWN.center) / 260);
    const w = rng.range(12, 20) + nearCenter * 10;
    const wallH = rng.range(7, 11) + nearCenter * 5;
    const roofH = w * rng.range(0.32, 0.5);
    const ground = TOWN.ground + rng.range(-3, 3) - nearCenter * 4;
    const top = ground - wallH;
    const eave = w * 0.12;
    houses.push(
      polygon([
        [x, ground],
        [x, top],
        [x - eave, top + 1],
        [x + w / 2, top - roofH],
        [x + w + eave, top + 1],
        [x + w, top],
        [x + w, ground],
      ]),
    );
    // 屋根の雪：左の面（月の側）を厚く
    roofSnow.push(
      polygon([
        [x - eave, top + 1],
        [x + w / 2, top - roofH],
        [x + w + eave, top + 1],
        [x + w + eave * 0.6, top - 0.6],
        [x + w / 2, top - roofH + 2.4],
        [x - eave * 0.4, top - 1.2],
      ]),
    );

    const count = w > 22 ? 2 : 1;
    for (let k = 0; k < count; k++) {
      if (rng.next() > 0.78) continue;
      const win: TownWindow = {
        x: x + (w / (count + 1)) * (k + 1) - 1.6,
        y: top + wallH * 0.3,
        w: 3.2,
        h: 3.6,
        dur: rng.range(8, 16),
        delay: rng.range(0, 8),
      };
      (rng.next() < BREATHE_RATIO ? breathing : windows).push(win);
    }
    if (rng.next() < 0.25) lamps.push({ x: x + w + rng.range(3, 8), y: ground - 6 });
    x += w + rng.range(2, 10) + (1 - nearCenter) * rng.range(0, 18);
  }

  // 集落の中心の小さな教会（遠くの鐘の音の主）
  const cx = TOWN.center;
  const g = TOWN.ground - 5;
  houses.push(polygon([[cx - 6, g], [cx - 6, g - 20], [cx, g - 36], [cx + 6, g - 20], [cx + 6, g]]));
  houses.push(polygon([[cx + 6, g], [cx + 6, g - 12], [cx + 28, g - 12], [cx + 28, g]]));
  roofSnow.push(polygon([[cx - 6, g - 20], [cx, g - 36], [cx + 1, g - 33], [cx - 4.5, g - 20.5]]));
  windows.push({ x: cx - 1.4, y: g - 17, w: 2.8, h: 5, dur: 0, delay: 0 });

  return { houses: houses.join(" "), roofSnow: roofSnow.join(" "), windows, breathing, lamps };
}
