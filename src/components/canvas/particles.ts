/**
 * 第1層の Canvas パーティクル。React に依存しない描画ロジック。
 * どれも「ゆっくり・小さく」（CLAUDE.md §4.3.4）。点滅に見える速い明滅は使わない。
 */
import { PARTICLE_COUNTS } from "@/data/scenery";
import type { ChapterId, TimeOfDay } from "@/types";

export type ParticleKind = "bokeh" | "leaves" | "stars" | "fireflies" | "constellation" | "data";

export type ParticlePalette = { particle: string; leaf: string; warm: string };

export interface ParticleSystem {
  step(dtSec: number, w: number, h: number): void;
  draw(ctx: CanvasRenderingContext2D, w: number, h: number, palette: ParticlePalette, tSec: number): void;
}

const COUNT = PARTICLE_COUNTS;
const CONSTELLATION_LINK_RATIO = 0.2; // 画面幅に対する、線で結ぶ星どうしの最大距離
const TAU = Math.PI * 2;

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * sky：空に属する粒子（第1層。山並みの奥に描く）
 * ground：庭先や地上に属する粒子。第1層に置くと田畑に隠れてしまうため、中景の手前に別の Canvas で描く
 */
export function getParticleKinds(
  chapter: ChapterId,
  timeOfDay: TimeOfDay,
  wireframe: boolean,
): { sky: ParticleKind[]; ground: ParticleKind[] } {
  if (wireframe || chapter >= 4) return { sky: ["constellation"], ground: ["data"] };
  if (chapter === 3) return { sky: ["stars"], ground: ["fireflies"] };
  return { sky: [timeOfDay === "night" ? "stars" : "bokeh"], ground: ["leaves"] };
}

/**
 * 光のにじみ（放射グラデーション）は毎フレーム作ると重いので、色と半径ごとに一度だけ
 * オフスクリーンに描いたスプライトを drawImage で使い回す。
 * 色は空の切替中に少しずつ変わるため、キャッシュは上限を超えたら捨てて作り直す。
 */
const SPRITE_CACHE_LIMIT = 48;
const spriteCache = new Map<string, HTMLCanvasElement>();

function glowSprite(color: string, r: number): HTMLCanvasElement {
  const radius = Math.max(1, Math.round(r));
  const key = `${color}|${radius}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;
  if (spriteCache.size >= SPRITE_CACHE_LIMIT) spriteCache.clear();
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = radius * 2;
  const sctx = sprite.getContext("2d");
  if (sctx) {
    const g = sctx.createRadialGradient(radius, radius, 0, radius, radius, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, "transparent");
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, radius * 2, radius * 2);
  }
  spriteCache.set(key, sprite);
  return sprite;
}

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number) {
  const sprite = glowSprite(color, r);
  ctx.globalAlpha = alpha;
  ctx.drawImage(sprite, x - sprite.width / 2, y - sprite.height / 2);
}

/** 木漏れ日の玉ボケ */
function createBokeh(w: number, h: number): ParticleSystem {
  const items = Array.from({ length: COUNT.bokeh }, () => ({
    x: rand(0, w), y: rand(0, h * 0.7), r: rand(24, 72), a: rand(0.06, 0.14),
    vx: rand(2, 6), vy: rand(-2, 2), phase: rand(0, TAU),
  }));
  return {
    step(dt, cw, ch) {
      for (const p of items) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x - p.r > cw) p.x = -p.r;
        if (p.y < -p.r || p.y > ch * 0.75) p.vy *= -1;
      }
    },
    draw(ctx, _w, _h, palette, t) {
      for (const p of items) glow(ctx, p.x, p.y, p.r, palette.particle, p.a * (0.8 + 0.2 * Math.sin(t * 0.3 + p.phase)));
    },
  };
}

/** 風に舞う葉のシルエット */
function createLeaves(w: number, h: number): ParticleSystem {
  const spawn = (x = rand(0, w)) => ({
    x, y: rand(-h * 0.1, h * 0.6), size: rand(4, 8), rot: rand(0, TAU),
    vr: rand(-0.6, 0.6), vx: rand(14, 28), vy: rand(6, 14), phase: rand(0, TAU),
  });
  const items = Array.from({ length: COUNT.leaves }, () => spawn());
  return {
    step(dt, cw, ch) {
      items.forEach((p, i) => {
        p.phase += dt * 0.8;
        p.x += (p.vx + Math.sin(p.phase) * 10) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.x > cw + 20 || p.y > ch * 0.85) items[i] = spawn(-20);
      });
    },
    draw(ctx, _w, _h, palette) {
      ctx.fillStyle = palette.leaf;
      for (const p of items) {
        ctx.globalAlpha = 0.55;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    },
  };
}

/** 瞬く星（周期は数秒。点滅には見せない） */
function createStars(w: number, h: number): ParticleSystem {
  const items = Array.from({ length: COUNT.stars }, () => ({
    x: rand(0, w), y: rand(0, h * 0.5), r: rand(0.5, 1.4), phase: rand(0, TAU), speed: rand(0.4, 1.2),
  }));
  return {
    step() {},
    draw(ctx, _w, _h, palette, t) {
      ctx.fillStyle = palette.particle;
      for (const s of items) {
        ctx.globalAlpha = 0.3 + 0.45 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, TAU);
        ctx.fill();
      }
    },
  };
}

/** 庭先をゆらゆら舞う蛍 */
function createFireflies(w: number, h: number): ParticleSystem {
  const items = Array.from({ length: COUNT.fireflies }, () => ({
    x: rand(w * 0.05, w * 0.95), y: rand(h * 0.58, h * 0.82), vx: rand(-8, 8), vy: rand(-4, 4),
    phase: rand(0, TAU), speed: rand(0.5, 1.1),
  }));
  return {
    step(dt, cw, ch) {
      for (const f of items) {
        f.vx = Math.max(-12, Math.min(12, f.vx + rand(-6, 6) * dt));
        f.vy = Math.max(-6, Math.min(6, f.vy + rand(-6, 6) * dt));
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (f.x < 0 || f.x > cw) f.vx *= -1;
        if (f.y < ch * 0.55 || f.y > ch * 0.85) f.vy *= -1;
      }
    },
    draw(ctx, _w, _h, palette, t) {
      for (const f of items) {
        const a = 0.25 + 0.6 * Math.max(0, Math.sin(t * f.speed + f.phase));
        glow(ctx, f.x, f.y, 12, palette.warm, a * 0.5);
        glow(ctx, f.x, f.y, 2.2, palette.warm, a);
      }
    },
  };
}

/** 空の奥の幾何学的な星座ライン */
function createConstellation(w: number, h: number): ParticleSystem {
  const nodes = Array.from({ length: COUNT.constellation }, () => ({ x: rand(w * 0.05, w * 0.95), y: rand(h * 0.05, h * 0.4) }));
  const maxDist = w * CONSTELLATION_LINK_RATIO;
  const edges: { a: number; b: number; phase: number }[] = [];
  nodes.forEach((n, i) =>
    nodes.forEach((m, j) => {
      if (j > i && Math.hypot(n.x - m.x, n.y - m.y) < maxDist) edges.push({ a: i, b: j, phase: rand(0, TAU) });
    }),
  );
  return {
    step() {},
    draw(ctx, _w, _h, palette, t) {
      ctx.strokeStyle = palette.particle;
      ctx.lineWidth = 0.7;
      for (const e of edges) {
        ctx.globalAlpha = 0.08 + 0.14 * (0.5 + 0.5 * Math.sin(t * 0.25 + e.phase));
        ctx.beginPath();
        ctx.moveTo(nodes[e.a].x, nodes[e.a].y);
        ctx.lineTo(nodes[e.b].x, nodes[e.b].y);
        ctx.stroke();
      }
      ctx.fillStyle = palette.particle;
      ctx.globalAlpha = 0.7;
      for (const n of nodes) ctx.fillRect(n.x - 1.2, n.y - 1.2, 2.4, 2.4);
    },
  };
}

/** 地上から空へ昇るデータ片 */
function createData(w: number, h: number): ParticleSystem {
  const spawn = (y = rand(h * 0.5, h)) => ({ x: rand(0, w), y, size: rand(1.5, 3.5), vy: rand(8, 20), phase: rand(0, TAU) });
  const items = Array.from({ length: COUNT.data }, () => spawn());
  return {
    step(dt, cw, ch) {
      items.forEach((p, i) => {
        p.y -= p.vy * dt;
        p.x += Math.sin(p.phase + p.y * 0.01) * 0.15;
        if (p.y < ch * 0.08) items[i] = { ...spawn(ch), x: rand(0, cw) };
      });
    },
    draw(ctx, _w, h, palette) {
      ctx.fillStyle = palette.particle;
      for (const p of items) {
        ctx.globalAlpha = Math.min(0.75, (p.y / h) * 0.9);
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
    },
  };
}

const FACTORIES: Record<ParticleKind, (w: number, h: number) => ParticleSystem> = {
  bokeh: createBokeh,
  leaves: createLeaves,
  stars: createStars,
  fireflies: createFireflies,
  constellation: createConstellation,
  data: createData,
};

/** 指定した種類の粒子の合計数（上限 MAX_PARTICLES の確認用） */
export function countParticles(kinds: ParticleKind[]): number {
  return kinds.reduce((sum, kind) => sum + COUNT[kind], 0);
}

export function createParticleSystems(kinds: ParticleKind[], w: number, h: number): ParticleSystem[] {
  return kinds.map((kind) => FACTORIES[kind](w, h));
}
