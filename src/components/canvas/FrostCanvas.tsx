"use client";

import { useEffect, useRef } from "react";
import { seeded, type Rng } from "@/components/canvas/landscape/random";
import { MAX_DEVICE_PIXEL_RATIO } from "@/data/scenery";

/** 一隅あたりの霜の枝の数と、枝の長さ（ガラスの短辺に対する比） */
const BRANCHES_PER_CORNER = 26;
const BRANCH_LENGTH = [0.05, 0.16] as const;
const MAX_DEPTH = 4;

/**
 * 窓ガラスの四隅に張った霜（氷の結晶の筋）。動かないので、大きさが変わったときに一度だけ描く。
 * 窓ガラスの範囲（scenery.css の .sc-glass）に置き、角がそのままガラスの隅になるようにする。
 */
export function FrostCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const color = getComputedStyle(canvas).getPropertyValue("--frost").trim();

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      const rng = seeded(19);
      const unit = Math.min(w, h);
      // 下の隅ほど冷気が溜まり、霜が濃く大きく育つ
      const corners: [number, number, number, number][] = [
        [0, h, -Math.PI / 4, 1],
        [w, h, (-3 * Math.PI) / 4, 1],
        [0, 0, Math.PI / 4, 0.55],
        [w, 0, (3 * Math.PI) / 4, 0.55],
      ];
      for (const [cx, cy, dir, strength] of corners) {
        for (let i = 0; i < BRANCHES_PER_CORNER * strength; i++) {
          const angle = dir + rng.range(-0.75, 0.75);
          const len = unit * rng.range(BRANCH_LENGTH[0], BRANCH_LENGTH[1]) * strength;
          const ox = cx + Math.cos(dir) * rng.range(0, unit * 0.04);
          const oy = cy + Math.sin(dir) * rng.range(0, unit * 0.04);
          branch(ctx, rng, ox, oy, angle, len, 0, 0.22 * strength);
        }
      }
    };

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    return () => observer.disconnect();
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" />;
}

/** 羊歯の葉のように、枝の途中から細い枝が斜めに分かれていく */
function branch(
  ctx: CanvasRenderingContext2D,
  rng: Rng,
  x: number,
  y: number,
  angle: number,
  len: number,
  depth: number,
  alpha: number,
) {
  const ex = x + Math.cos(angle) * len;
  const ey = y + Math.sin(angle) * len;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = Math.max(0.35, 1.1 - depth * 0.25);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  if (depth >= MAX_DEPTH || len < 4) return;
  const forks = rng.int(2, 4);
  for (let k = 0; k < forks; k++) {
    const t = rng.range(0.25, 0.9);
    const side = k % 2 === 0 ? 1 : -1;
    branch(
      ctx,
      rng,
      x + (ex - x) * t,
      y + (ey - y) * t,
      angle + side * rng.range(0.5, 1.05),
      len * rng.range(0.3, 0.5),
      depth + 1,
      alpha * 0.8,
    );
  }
}
