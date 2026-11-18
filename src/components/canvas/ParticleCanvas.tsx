"use client";

import { useEffect, useRef } from "react";
import { createParticleSystems, type ParticleKind, type ParticlePalette } from "@/components/canvas/particles";
import {
  FRAME_INTERVAL_MS,
  MAX_DEVICE_PIXEL_RATIO,
  PALETTE_REFRESH_MS,
  SKY_TRANSITION_MS,
} from "@/data/scenery";

type ParticleCanvasProps = {
  kinds: ParticleKind[];
  paused: boolean;
  /** 空の配色が変わったことを知らせるキー（省電力時の静止画を描き直すため） */
  paletteKey: string;
};

const MAX_STEP_SEC = 0.1; // タブ復帰直後などに粒子が飛ばないよう、1ステップの経過時間を頭打ちにする

// 色は scenery.css の CSS 変数から読む（空の切替に合わせて補間されるので定期的に読み直す）
function readPalette(el: HTMLElement): ParticlePalette {
  const style = getComputedStyle(el);
  return {
    particle: style.getPropertyValue("--particle").trim(),
    leaf: style.getPropertyValue("--leaf").trim(),
    warm: style.getPropertyValue("--warm-light").trim(),
  };
}

export function ParticleCanvas({ kinds, paused, paletteKey }: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const kindsKey = kinds.join(",");

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let systems = createParticleSystems(kindsKey.split(",") as ParticleKind[], 1, 1);
    let palette = readPalette(canvas);
    let paletteReadAt = 0;
    let rafId = 0;
    let last = performance.now();
    let lastDraw = 0;

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const s of systems) s.draw(ctx, width, height, palette, now / 1000);
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      systems = createParticleSystems(kindsKey.split(",") as ParticleKind[], width, height);
      draw(performance.now());
    };

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      // 置き時計として長時間動かすため、描画は約30fpsに間引く
      if (now - lastDraw < FRAME_INTERVAL_MS) return;
      const dt = Math.min((now - last) / 1000, MAX_STEP_SEC);
      last = now;
      lastDraw = now;
      if (now - paletteReadAt > PALETTE_REFRESH_MS) {
        palette = readPalette(canvas);
        paletteReadAt = now;
      }
      for (const s of systems) s.step(dt, width, height);
      draw(now);
    };

    const start = () => {
      if (paused || document.hidden || rafId) return;
      last = performance.now();
      rafId = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    // 省電力時はループを張らず、静止画として1回だけ描く
    start();
    document.addEventListener("visibilitychange", onVisibility);
    // 省電力中に空が切り替わったら、色の補間が終わった頃に静止画を描き直す
    const redrawTimer = window.setTimeout(() => {
      palette = readPalette(canvas);
      if (!rafId) draw(performance.now());
    }, SKY_TRANSITION_MS);

    return () => {
      window.clearTimeout(redrawTimer);
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [kindsKey, paused, paletteKey]);

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" />;
}
