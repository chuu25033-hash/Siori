import type { MountainRange } from "@/components/canvas/landscape/mountains";
import {
  ASPECT,
  FAR_FOREST,
  FAR_RANGE,
  MID_FOREST,
  MID_RANGE,
  NEAR_RANGE,
  NEAR_TREES,
  SNOW_DRIFTS,
  STARS,
  TOWN_SCENE,
  VIEW_BOX,
} from "@/components/canvas/landscape/scene";
import { TOWN } from "@/components/canvas/landscape/town";

/**
 * 冬の白夜の風景（静止 SVG の層）。奥から
 * 星 → 遠い山並み（ぼかし）→ 中景の山・谷の靄・林帯・麓の街・手前の丘・木立・雪原 → 明滅する窓 → 最前景の大木。
 * 明滅する窓明かりは、ぼかしを含む層とは別の SVG に分ける（CLAUDE.md §5.2）。
 */
export function WinterLandscape() {
  return (
    <>
      <StarField />
      <svg className="sc-far absolute inset-0 size-full" viewBox={VIEW_BOX} preserveAspectRatio={ASPECT}>
        {/* 遠い山は空気に霞むぶん、光と影の境目を大きくぼかす（狭い影の面が縦の筋に見えないように） */}
        <RangeFilters prefix="far" terminatorBlur={6} />
        <Range range={FAR_RANGE} tone="far" prefix="far" />
      </svg>
      <MiddleGround />
      <BreathingWindows />
      <svg className="absolute inset-0 size-full" viewBox={VIEW_BOX} preserveAspectRatio={ASPECT}>
        <path className="sc-tree-near" d={NEAR_TREES.body} />
        <path className="sc-tree-near-snow" d={NEAR_TREES.snow} />
      </svg>
    </>
  );
}

function StarField() {
  return (
    <svg className="absolute inset-0 size-full" viewBox={VIEW_BOX} preserveAspectRatio={ASPECT}>
      {STARS.map((s, i) => (
        <circle key={i} className="sc-star" cx={s.x} cy={s.y} r={s.r} opacity={s.o} />
      ))}
    </svg>
  );
}

type Tone = "far" | "mid" | "near";

/** 山肌と雪原に使う静止したぼかし（SVG ごとに定義する） */
function RangeFilters({ prefix, terminatorBlur }: { prefix: string; terminatorBlur: number }) {
  return (
    <defs>
      <filter id={`${prefix}-terminator`} x="-5%" y="-5%" width="110%" height="110%">
        <feGaussianBlur stdDeviation={terminatorBlur} />
      </filter>
      <filter id={`${prefix}-gully-soft`} x="-5%" y="-5%" width="110%" height="110%">
        <feGaussianBlur stdDeviation="0.9" />
      </filter>
      <filter id={`${prefix}-drift-shadow`} x="-5%" y="-50%" width="110%" height="200%">
        <feGaussianBlur stdDeviation="7" />
      </filter>
    </defs>
  );
}

/** 山並み：影の面のシルエット → 光の当たる斜面 → 沢の影と雪の尾根 */
function Range({ range, tone, prefix }: { range: MountainRange; tone: Tone; prefix: string }) {
  return (
    <g>
      <defs>
        {/* 光の面は峰で最も明るく、裾へ向かって影の面に溶ける（谷で縦の境目を作らない） */}
        <linearGradient id={`lit-${tone}`} x1="0" y1={range.top} x2="0" y2={range.base} gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: `var(--m-${tone}-lit-top)` }} />
          <stop offset="0.55" style={{ stopColor: `var(--m-${tone}-lit-base)`, stopOpacity: 0.75 }} />
          <stop offset="1" style={{ stopColor: `var(--m-${tone}-lit-base)`, stopOpacity: 0 }} />
        </linearGradient>
        <linearGradient id={`shade-${tone}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: `var(--m-${tone}-shade-top)` }} />
          <stop offset="1" style={{ stopColor: `var(--m-${tone}-shade-base)` }} />
        </linearGradient>
      </defs>
      <path d={range.silhouette} fill={`url(#shade-${tone})`} />
      {/* 光と影の境目・沢の筋はぼかして、切り絵の硬い縁にしない（どれも静止した層） */}
      <path d={range.litFaces} fill={`url(#lit-${tone})`} filter={`url(#${prefix}-terminator)`} />
      <g filter={`url(#${prefix}-gully-soft)`}>
        <path className={`sc-gully sc-gully-${tone}`} d={range.shadowGullies} />
        <path className={`sc-ridge-snow sc-ridge-snow-${tone}`} d={range.snowRidges} />
      </g>
    </g>
  );
}

function MiddleGround() {
  return (
    <svg className="absolute inset-0 size-full" viewBox={VIEW_BOX} preserveAspectRatio={ASPECT}>
      <RangeFilters prefix="mg" terminatorBlur={2.4} />
      <defs>
        <linearGradient id="valley-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--mist)", stopOpacity: 0 }} />
          <stop offset="0.55" style={{ stopColor: "var(--mist)", stopOpacity: 0.5 }} />
          <stop offset="1" style={{ stopColor: "var(--mist)", stopOpacity: 0 }} />
        </linearGradient>
        <radialGradient id="town-haze">
          <stop offset="0" style={{ stopColor: "var(--town-light)", stopOpacity: 0.5 }} />
          <stop offset="0.45" style={{ stopColor: "var(--town-light)", stopOpacity: 0.14 }} />
          <stop offset="1" style={{ stopColor: "var(--town-light)", stopOpacity: 0 }} />
        </radialGradient>
        <filter id="soft-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        {SNOW_DRIFTS.map((_, i) => (
          <linearGradient key={i} id={`drift-${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: "var(--snow-crest)" }} />
            <stop offset="0.16" style={{ stopColor: "var(--snow-body)" }} />
            <stop offset="1" style={{ stopColor: "var(--snow-hollow)" }} />
          </linearGradient>
        ))}
      </defs>

      {/* 遠い山並みの裾にかかる靄 */}
      <rect x={-40} y={560} width={1680} height={130} fill="url(#valley-mist)" />
      <Range range={MID_RANGE} tone="mid" prefix="mg" />
      <rect x={-40} y={630} width={1680} height={90} fill="url(#valley-mist)" />

      <path className="sc-tree-far" d={FAR_FOREST.body} />

      {/* 麓の街：集落を包む光の靄 → 家並み → 窓明かり */}
      <ellipse cx={TOWN.center} cy={TOWN.ground - 8} rx={300} ry={58} fill="url(#town-haze)" />
      <path className="sc-house" d={TOWN_SCENE.houses} />
      <path className="sc-roof-snow" d={TOWN_SCENE.roofSnow} />
      <g filter="url(#soft-glow)">
        {TOWN_SCENE.windows.map((w, i) => (
          <rect key={i} className="sc-window-glow" x={w.x - 2} y={w.y - 2} width={w.w + 4} height={w.h + 4} />
        ))}
        {TOWN_SCENE.lamps.map((l, i) => (
          <circle key={i} className="sc-window-glow" cx={l.x} cy={l.y} r={4} />
        ))}
      </g>
      {TOWN_SCENE.windows.map((w, i) => (
        <rect key={i} className="sc-window" x={w.x} y={w.y} width={w.w} height={w.h} />
      ))}
      {TOWN_SCENE.lamps.map((l, i) => (
        <circle key={i} className="sc-window" cx={l.x} cy={l.y} r={1.3} />
      ))}

      <Range range={NEAR_RANGE} tone="near" prefix="mg" />
      <path className="sc-tree-mid" d={MID_FOREST.body} />
      <path className="sc-tree-mid-snow" d={MID_FOREST.snow} />

      {SNOW_DRIFTS.map((drift, i) => (
        <g key={i}>
          {/* 吹き溜まりの手前に落ちる青い影（奥の雪面に掛かる） */}
          {i > 0 && (
            <path className="sc-drift-shadow" d={drift.crest} transform="translate(0 -7)" filter="url(#mg-drift-shadow)" />
          )}
          <path d={drift.fill} fill={`url(#drift-${i})`} />
          <path className="sc-snow-glint" d={drift.crest} />
        </g>
      ))}
    </svg>
  );
}

/** ごくゆっくり明滅する窓明かり（ぼかしなしの別 SVG） */
function BreathingWindows() {
  return (
    <svg className="absolute inset-0 size-full" viewBox={VIEW_BOX} preserveAspectRatio={ASPECT}>
      {TOWN_SCENE.breathing.map((w, i) => (
        <rect
          key={i}
          className="sc-window sc-window-breathe"
          x={w.x}
          y={w.y}
          width={w.w}
          height={w.h}
          style={{ "--dur": `${w.dur}s`, "--delay": `${w.delay}s` } as React.CSSProperties}
        />
      ))}
    </svg>
  );
}
