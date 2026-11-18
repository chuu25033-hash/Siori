type TeaSetProps = {
  visible: boolean;
};

const STEAM = [
  { d: "M104 30 C98 22 110 16 104 6", delay: 0 },
  { d: "M114 32 C108 22 120 18 114 8", delay: -1.6 },
  { d: "M124 30 C118 24 130 16 124 6", delay: -3 },
];

/** 休憩中だけ縁側に置かれる、湯気の立つ湯呑みと和菓子 */
export function TeaSet({ visible }: TeaSetProps) {
  return (
    <svg
      className="sc-tea absolute bottom-[4.5%] left-[24%] h-auto w-[clamp(96px,10vw,160px)]"
      data-visible={visible}
      viewBox="0 0 150 80"
    >
      {/* 菓子皿と和菓子 */}
      <ellipse className="sc-tea-plate sc-shape sc-w-kin" cx={44} cy={70} rx={38} ry={7} />
      <path className="sc-wagashi sc-shape sc-w-kin" d="M24 66 C24 50 36 44 44 44 C52 44 64 50 64 66 Z" />
      <path className="sc-wagashi-leaf sc-shape sc-w-midori" d="M40 46 C42 38 50 36 54 38 C50 42 46 46 40 46 Z" />
      {/* 湯呑み */}
      <path className="sc-cup sc-shape sc-w-kin" d="M98 36 L132 36 L128 72 C127 75 103 75 102 72 Z" />
      <rect className="sc-cup-band sc-shape sc-w-midori" x={99.5} y={46} width={31} height={4} />
      {STEAM.map((s) => (
        <path
          key={s.d}
          className="sc-steam sc-steam-line sc-shape sc-w-kin"
          strokeWidth={1.6}
          strokeLinecap="round"
          style={{ animationDelay: `${s.delay}s` }}
          d={s.d}
        />
      ))}
    </svg>
  );
}
