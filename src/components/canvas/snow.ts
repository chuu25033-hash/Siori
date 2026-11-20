/**
 * 冬の空気を描く Canvas の粒子。React に依存しない描画ロジック（CLAUDE.md §5.1〜5.2）。
 *   far  ：遠くの細かな粉雪
 *   mid  ：中景を舞う雪
 *   near ：手前をゆっくり大きくぼけて横切る雪（事前に描いたぼけのスプライトを使い回す）
 *   dust ：空気中できらめくダイヤモンドダスト（数秒周期でなめらかに光る。点滅させない）
 * どの層も、ゆっくり強弱する共通の風で横へ流れる。
 */
import { SNOW_COUNTS, WIND } from "@/data/scenery";

type Depth = "far" | "mid" | "near";

type Flake = {
  x: number;
  y: number;
  r: number;
  vy: number;
  sway: number;
  phase: number;
  alpha: number;
  depth: Depth;
};

type Dust = { x: number; y: number; vx: number; vy: number; period: number; phase: number; size: number };

/** 層ごとの大きさ・落ちる速さ・揺れ幅・明るさ・風の受け方 */
const DEPTHS: Record<Depth, { r: [number, number]; vy: [number, number]; sway: [number, number]; alpha: [number, number]; wind: number }> = {
  far: { r: [0.45, 1], vy: [9, 17], sway: [3, 7], alpha: [0.3, 0.6], wind: 0.45 },
  mid: { r: [1.1, 2], vy: [18, 30], sway: [8, 16], alpha: [0.55, 0.85], wind: 0.75 },
  near: { r: [7, 14], vy: [16, 28], sway: [14, 26], alpha: [0.12, 0.28], wind: 1.35 },
};

const TAU = Math.PI * 2;
const rand = (min: number, max: number) => min + Math.random() * (max - min);

export type SnowPalette = { snow: string; dust: string };

export interface SnowSystem {
  step(dtSec: number, tSec: number, w: number, h: number): void;
  draw(ctx: CanvasRenderingContext2D, palette: SnowPalette, tSec: number): void;
}

/** 手前のぼけ雪：芯が明るく、縁がやわらかく溶けるスプライト */
let bokehSprite: { color: string; canvas: HTMLCanvasElement } | null = null;
const BOKEH_SPRITE_RADIUS = 32;

function bokeh(color: string): HTMLCanvasElement {
  if (bokehSprite?.color === color) return bokehSprite.canvas;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = BOKEH_SPRITE_RADIUS * 2;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(BOKEH_SPRITE_RADIUS, BOKEH_SPRITE_RADIUS, 0, BOKEH_SPRITE_RADIUS, BOKEH_SPRITE_RADIUS, BOKEH_SPRITE_RADIUS);
    g.addColorStop(0, color);
    g.addColorStop(0.4, color);
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  bokehSprite = { color, canvas };
  return canvas;
}

function spawn(depth: Depth, w: number, h: number, y = rand(0, h)): Flake {
  const d = DEPTHS[depth];
  return {
    x: rand(-40, w + 40),
    y,
    r: rand(d.r[0], d.r[1]),
    vy: rand(d.vy[0], d.vy[1]),
    sway: rand(d.sway[0], d.sway[1]),
    phase: rand(0, TAU),
    alpha: rand(d.alpha[0], d.alpha[1]),
    depth,
  };
}

/** ダイヤモンドダストは地平〜窓の中ほどの空気に漂う */
function spawnDust(w: number, h: number): Dust {
  return {
    x: rand(0, w),
    y: rand(h * 0.3, h * 0.85),
    vx: rand(-3, 3),
    vy: rand(-2, 2),
    period: rand(4, 9),
    phase: rand(0, TAU),
    size: rand(0.6, 1.2),
  };
}

/** 風：基本の流れに、数十秒周期のゆるやかな強弱を重ねる */
const windAt = (t: number) => WIND.base + WIND.gust * (0.6 * Math.sin(t * WIND.gustRate) + 0.4 * Math.sin(t * WIND.gustRate * 2.7 + 1.3));

export type SnowCounts = { far: number; mid: number; near: number; dust: number };

export function createSnow(w: number, h: number, counts: SnowCounts = SNOW_COUNTS): SnowSystem {
  const flakes: Flake[] = [
    ...Array.from({ length: counts.far }, () => spawn("far", w, h)),
    ...Array.from({ length: counts.mid }, () => spawn("mid", w, h)),
    ...Array.from({ length: counts.near }, () => spawn("near", w, h)),
  ];
  const dust = Array.from({ length: counts.dust }, () => spawnDust(w, h));

  return {
    step(dt, t, cw, ch) {
      const wind = windAt(t);
      flakes.forEach((f, i) => {
        f.y += f.vy * dt;
        f.x += wind * DEPTHS[f.depth].wind * dt;
        if (f.y - f.r > ch) flakes[i] = spawn(f.depth, cw, ch, -f.r * 2);
        else if (f.x - f.r > cw + 40) f.x = -40 - f.r;
      });
      for (const d of dust) {
        d.x += (d.vx + wind * 0.25) * dt;
        d.y += d.vy * dt;
        if (d.x > cw + 10) d.x = -10;
        if (d.y < ch * 0.25 || d.y > ch * 0.9) d.vy *= -1;
      }
    },
    draw(ctx, palette, t) {
      ctx.fillStyle = palette.snow;
      for (const f of flakes) {
        // 横揺れは位置に足すだけにして、状態を持たせない（静止描画でも同じ形になる）
        const x = f.x + Math.sin(t * 0.45 + f.phase) * f.sway;
        ctx.globalAlpha = f.alpha;
        if (f.depth === "near") {
          const sprite = bokeh(palette.snow);
          const size = f.r * 2 * 1.6;
          ctx.drawImage(sprite, x - size / 2, f.y - size / 2, size, size);
        } else {
          ctx.beginPath();
          ctx.arc(x, f.y, f.r, 0, TAU);
          ctx.fill();
        }
      }

      // ダイヤモンドダスト：数秒に一度、なめらかに光って消える
      ctx.strokeStyle = palette.dust;
      ctx.fillStyle = palette.dust;
      for (const d of dust) {
        const wave = 0.5 + 0.5 * Math.sin((t / d.period) * TAU + d.phase);
        const glint = Math.pow(wave, 6);
        ctx.globalAlpha = 0.12 + 0.75 * glint;
        ctx.fillRect(d.x - d.size / 2, d.y - d.size / 2, d.size, d.size);
        if (glint > 0.25) {
          const len = 1.5 + glint * 4;
          ctx.globalAlpha = glint * 0.6;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(d.x - len, d.y);
          ctx.lineTo(d.x + len, d.y);
          ctx.moveTo(d.x, d.y - len);
          ctx.lineTo(d.x, d.y + len);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}
