"use client";

import { useEffect, useRef } from "react";
import { createSnow } from "@/components/canvas/snow";
import { FRAME_INTERVAL_MS, MAX_DEVICE_PIXEL_RATIO } from "@/data/scenery";

type SnowCanvasProps = {
  /** 省電力：ループを張らず、静止画として1回だけ描く */
  paused: boolean;
};

const MAX_STEP_SEC = 0.1; // タブ復帰直後などに雪が飛ばないよう、1ステップの経過時間を頭打ちにする

export function SnowCanvas({ paused }: SnowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const color = getComputedStyle(canvas).getPropertyValue("--snow").trim();
    let width = 0;
    let height = 0;
    let snow = createSnow(1, 1);
    let rafId = 0;
    let last = performance.now();
    let lastDraw = 0;

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      snow.draw(ctx, color, now / 1000);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      snow = createSnow(width, height);
      draw(performance.now());
    };

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (now - lastDraw < FRAME_INTERVAL_MS) return;
      const dt = Math.min((now - last) / 1000, MAX_STEP_SEC);
      last = now;
      lastDraw = now;
      snow.step(dt, width, height);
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
    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [paused]);

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" />;
}
