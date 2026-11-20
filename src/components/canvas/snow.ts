/**
 * しんしんと降る雪。React に依存しない描画ロジック（CLAUDE.md §5.2）。
 * 遠くの細かな雪と、窓のすぐ外の大きめの雪の2種類を、1枚の Canvas に描く。
 */
import { SNOW_COUNTS } from "@/data/scenery";

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; alpha: number };

const DEPTHS = {
  far: { r: [0.6, 1.4], vy: [10, 22], sway: [4, 10], alpha: [0.35, 0.6] },
  near: { r: [1.6, 3], vy: [24, 42], sway: [10, 22], alpha: [0.6, 0.9] },
} as const;

const TAU = Math.PI * 2;
const rand = (min: number, max: number) => min + Math.random() * (max - min);

function spawn(depth: keyof typeof DEPTHS, w: number, h: number, y = rand(0, h)): Flake {
  const d = DEPTHS[depth];
  return {
    x: rand(0, w),
    y,
    r: rand(d.r[0], d.r[1]),
    vy: rand(d.vy[0], d.vy[1]),
    sway: rand(d.sway[0], d.sway[1]),
    phase: rand(0, TAU),
    alpha: rand(d.alpha[0], d.alpha[1]),
  };
}

export interface SnowSystem {
  step(dtSec: number, w: number, h: number): void;
  draw(ctx: CanvasRenderingContext2D, color: string, tSec: number): void;
}

export function createSnow(w: number, h: number): SnowSystem {
  const flakes = [
    ...Array.from({ length: SNOW_COUNTS.far }, () => spawn("far", w, h)),
    ...Array.from({ length: SNOW_COUNTS.near }, () => spawn("near", w, h)),
  ];
  const depthOf = (i: number) => (i < SNOW_COUNTS.far ? "far" : "near");

  return {
    step(dt, cw, ch) {
      flakes.forEach((f, i) => {
        f.y += f.vy * dt;
        if (f.y - f.r > ch) flakes[i] = spawn(depthOf(i), cw, ch, -f.r * 2);
      });
    },
    draw(ctx, color, t) {
      ctx.fillStyle = color;
      for (const f of flakes) {
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        // 横揺れは位置に足すだけにして、状態を持たせない（静止描画でも同じ形になる）
        ctx.arc(f.x + Math.sin(t * 0.5 + f.phase) * f.sway, f.y, f.r, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  };
}
