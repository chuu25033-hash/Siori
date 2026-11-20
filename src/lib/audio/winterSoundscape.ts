/**
 * 冬の環境音を Web Audio API だけで合成する（CLAUDE.md §5.4）。音源ファイルは使わない。
 *   冬の風：ブラウンノイズ → ローパス。ごく遅い LFO で帯域と音量を揺らす
 *   薪の音：低いノイズの床音 ＋ ランダムな間隔で鳴る短い「ぱちっ」
 */
import type { AmbientSoundId } from "@/types";

const NOISE_SECONDS = 4;
const WIND = { cutoffHz: 420, sweepHz: 260, sweepRate: 0.06, swellRate: 0.09, swellDepth: 0.3 } as const;
const FIRE = { rumbleHz: 160, rumbleLevel: 0.45, crackleMinMs: 90, crackleMaxMs: 900, crackleVariants: 6 } as const;
/** 各音源の音量に掛ける上限（最大でも控えめに鳴らす） */
const LEVEL_CEILING: Record<AmbientSoundId, number> = { wind: 0.7, fire: 0.6 };
const RAMP_SEC = 0.4;

export interface WinterSoundscape {
  setVolume(id: AmbientSoundId, value: number): void;
  /** 計測の終わりに鳴らす、小さな鈴の音 */
  chime(): void;
  suspend(): Promise<void>;
  resume(): Promise<void>;
  dispose(): void;
}

function brownNoise(ctx: AudioContext): AudioBuffer {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * NOISE_SECONDS, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = last * 3.5;
  }
  return buffer;
}

/** 減衰する短いノイズ（薪の爆ぜる一粒） */
function crackleBuffer(ctx: AudioContext): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * (0.015 + Math.random() * 0.05));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
  return buffer;
}

function lfo(ctx: AudioContext, rate: number, depth: number, target: AudioParam) {
  const osc = ctx.createOscillator();
  osc.frequency.value = rate;
  const gain = ctx.createGain();
  gain.gain.value = depth;
  osc.connect(gain).connect(target);
  osc.start();
  return osc;
}

export function createWinterSoundscape(): WinterSoundscape {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.connect(ctx.destination);
  const noise = brownNoise(ctx);

  const loop = () => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    // 同じバッファを鳴らす音源どうしが揃って聞こえないよう、再生位置をずらす
    src.start(0, Math.random() * NOISE_SECONDS);
    return src;
  };

  // 冬の風
  const windGain = ctx.createGain();
  windGain.gain.value = 0;
  const windSwell = ctx.createGain();
  windSwell.gain.value = 1 - WIND.swellDepth;
  const windFilter = ctx.createBiquadFilter();
  windFilter.type = "lowpass";
  windFilter.frequency.value = WIND.cutoffHz;
  windFilter.Q.value = 0.8;
  loop().connect(windFilter).connect(windSwell).connect(windGain).connect(master);
  const oscillators = [
    lfo(ctx, WIND.sweepRate, WIND.sweepHz, windFilter.frequency),
    lfo(ctx, WIND.swellRate, WIND.swellDepth, windSwell.gain),
  ];

  // 薪の音
  const fireGain = ctx.createGain();
  fireGain.gain.value = 0;
  fireGain.connect(master);
  const rumbleFilter = ctx.createBiquadFilter();
  rumbleFilter.type = "lowpass";
  rumbleFilter.frequency.value = FIRE.rumbleHz;
  const rumbleGain = ctx.createGain();
  rumbleGain.gain.value = FIRE.rumbleLevel;
  loop().connect(rumbleFilter).connect(rumbleGain).connect(fireGain);

  const crackles = Array.from({ length: FIRE.crackleVariants }, () => crackleBuffer(ctx));
  let crackleTimer = 0;
  const crackle = () => {
    if (ctx.state === "running" && fireGain.gain.value > 0.001) {
      const src = ctx.createBufferSource();
      src.buffer = crackles[Math.floor(Math.random() * crackles.length)];
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = 1200 + Math.random() * 3000;
      band.Q.value = 1.2;
      const level = ctx.createGain();
      level.gain.value = 0.2 + Math.random() * 0.6;
      src.connect(band).connect(level).connect(fireGain);
      src.start();
    }
    const delay = FIRE.crackleMinMs + Math.random() ** 2 * (FIRE.crackleMaxMs - FIRE.crackleMinMs);
    crackleTimer = window.setTimeout(crackle, delay);
  };
  crackle();

  const gains: Record<AmbientSoundId, GainNode> = { wind: windGain, fire: fireGain };

  return {
    setVolume(id, value) {
      const target = Math.max(0, Math.min(1, value)) * LEVEL_CEILING[id];
      gains[id].gain.setTargetAtTime(target, ctx.currentTime, RAMP_SEC);
    },
    chime() {
      const t = ctx.currentTime;
      for (const [freq, level] of [
        [1046.5, 0.12],
        [1568, 0.05],
      ] as const) {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq;
        const env = ctx.createGain();
        env.gain.setValueAtTime(0, t);
        env.gain.linearRampToValueAtTime(level, t + 0.01);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 3);
        osc.connect(env).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 3.1);
      }
    },
    suspend: () => ctx.suspend(),
    resume: () => ctx.resume(),
    dispose() {
      window.clearTimeout(crackleTimer);
      oscillators.forEach((o) => o.stop());
      void ctx.close();
    },
  };
}
