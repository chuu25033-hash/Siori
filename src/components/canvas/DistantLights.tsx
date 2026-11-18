import { MAX_DISTANT_LIGHTS } from "@/data/scenery";

type DistantLightsProps = {
  count: number;
};

/**
 * 灯りの置き場所（中景 SVG の座標系）。集落の窓明かりと駅の提灯。
 * 先頭から順に灯るので、近く・目立つ場所ほど前に置く。
 */
const SLOTS: readonly { x: number; y: number; duration: number; delay: number }[] = [
  { x: 1268, y: 516, duration: 7.2, delay: 0 },
  { x: 410, y: 530, duration: 8.4, delay: -2.1 },
  { x: 1340, y: 518, duration: 6.6, delay: -4.3 },
  { x: 470, y: 530, duration: 7.8, delay: -1.2 },
  { x: 1210, y: 518, duration: 8.9, delay: -3.4 },
  { x: 1402, y: 516, duration: 6.9, delay: -5.6 },
  { x: 1458, y: 521, duration: 7.5, delay: -0.7 },
  { x: 1286, y: 521, duration: 8.1, delay: -6.2 },
  { x: 760, y: 470, duration: 9.2, delay: -2.8 },
  { x: 1012, y: 458, duration: 8.6, delay: -4.9 },
  { x: 190, y: 498, duration: 7.4, delay: -1.9 },
  { x: 620, y: 490, duration: 9.6, delay: -3.7 },
  { x: 1352, y: 522, duration: 6.8, delay: -5.1 },
  { x: 1414, y: 522, duration: 8.3, delay: -2.4 },
];

export function DistantLights({ count }: DistantLightsProps) {
  const visible = SLOTS.slice(0, Math.max(0, Math.min(count, MAX_DISTANT_LIGHTS)));

  return (
    <g className="sc-lights">
      <defs>
        <radialGradient id="sc-light-glow" className="sc-light-glow">
          <stop offset="0" stopOpacity={0.55} />
          <stop offset="1" stopOpacity={0} />
        </radialGradient>
      </defs>
      {visible.map((slot) => (
        <g
          key={`${slot.x}-${slot.y}`}
          className="sc-light"
          style={{ animationDuration: `${slot.duration}s`, animationDelay: `${slot.delay}s` }}
        >
          <circle cx={slot.x} cy={slot.y} r={11} fill="url(#sc-light-glow)" />
          <circle className="sc-light-core sc-shape sc-w-kin" cx={slot.x} cy={slot.y} r={1.8} />
        </g>
      ))}
    </g>
  );
}
