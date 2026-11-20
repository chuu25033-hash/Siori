/**
 * 第2層：遠くの雪化粧の山並み、麓の街の灯り、雪原の木立（静止 SVG）。
 * 遠い山ほど空に溶けるよう淡くし、手前ほど濃いシルエットにする。
 */

const VIEW_BOX = "0 0 1600 900";

const FAR_RIDGE =
  "M0 560 L120 500 L230 530 L360 430 L470 490 L560 450 L700 360 L820 450 L930 410 L1060 470 L1180 390 L1300 460 L1420 420 L1600 500 L1600 900 L0 900 Z";
const FAR_CAPS =
  "M330 455 L360 430 L392 452 L375 448 L360 458 Z M660 395 L700 360 L742 392 L720 388 L700 402 L684 392 Z M1145 418 L1180 390 L1218 418 L1196 414 L1180 424 Z";
const NEAR_RIDGE =
  "M0 640 L150 580 L260 610 L420 520 L540 590 L640 560 L780 610 L920 540 L1040 600 L1160 570 L1300 620 L1440 560 L1600 610 L1600 900 L0 900 Z";
const NEAR_CAPS =
  "M385 545 L420 520 L458 548 L436 544 L420 556 L404 546 Z M885 565 L920 540 L958 566 L936 562 L920 574 Z M1405 584 L1440 560 L1476 586 L1456 582 L1440 592 Z";
const GROUND = "M0 720 C300 690 520 705 800 700 C1080 695 1300 680 1600 705 L1600 900 L0 900 Z";

/** 麓の街の灯り [x, y, 半径, 明滅するか, 周期s, 遅れs] */
const TOWN_LIGHTS: [number, number, number, boolean, number, number][] = [
  [610, 688, 2.4, false, 0, 0],
  [628, 682, 2, true, 11, 0],
  [645, 690, 2.6, false, 0, 0],
  [664, 684, 1.8, true, 8, 2.5],
  [690, 692, 2.2, false, 0, 0],
  [712, 686, 2, true, 13, 4],
  [735, 693, 2.4, false, 0, 0],
  [930, 690, 2, false, 0, 0],
  [952, 684, 2.4, true, 10, 1.5],
  [975, 692, 1.8, false, 0, 0],
  [1010, 688, 2.2, true, 12, 6],
];

/** 雪原の木立 [x, 根元の y, 高さ] */
const TREES: [number, number, number][] = [
  [80, 760, 120],
  [140, 770, 90],
  [1460, 765, 130],
  [1520, 775, 95],
  [1390, 772, 70],
];

function fir(x: number, y: number, h: number) {
  const w = h * 0.42;
  // 三段に重なる枝を、ひと筆の輪郭で描く
  return `M${x} ${y - h} L${x + w * 0.55} ${y - h * 0.62} L${x + w * 0.3} ${y - h * 0.62} L${x + w * 0.8} ${y - h * 0.3} L${x + w * 0.45} ${y - h * 0.3} L${x + w} ${y} L${x - w} ${y} L${x - w * 0.45} ${y - h * 0.3} L${x - w * 0.8} ${y - h * 0.3} L${x - w * 0.3} ${y - h * 0.62} L${x - w * 0.55} ${y - h * 0.62} Z`;
}

export function WinterLandscape() {
  return (
    <>
      <svg className="absolute inset-0 size-full" viewBox={VIEW_BOX} preserveAspectRatio="xMidYMax slice">
        <defs>
          {/* 灯りのにじみ。動かない光彩の円にだけ掛ける（明滅する灯りの粒には掛けない） */}
          <filter id="town-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <path className="sc-mtn-far" d={FAR_RIDGE} />
        <path className="sc-snowcap-far" d={FAR_CAPS} />
        <path className="sc-mtn-near" d={NEAR_RIDGE} />
        <path className="sc-snowcap" d={NEAR_CAPS} />

        {/* 遠くの教会の尖塔 */}
        <path className="sc-steeple" d="M820 694 L820 664 L826 650 L832 664 L832 694 Z" />

        {TOWN_LIGHTS.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} className="sc-town-glow" cx={x} cy={y} r={r * 4} filter="url(#town-glow)" />
        ))}

        <path className="sc-ground" d={GROUND} />
        {TREES.map(([x, y, h]) => (
          <path key={x} className="sc-tree" d={fir(x, y, h)} />
        ))}
      </svg>
      {/* 明滅する灯りの粒は別の SVG に分け、動きでぼかしが再計算されないようにする（CLAUDE.md §5.2） */}
      <svg className="absolute inset-0 size-full" viewBox={VIEW_BOX} preserveAspectRatio="xMidYMax slice">
        {TOWN_LIGHTS.map(([x, y, r, breathe, dur, delay]) => (
          <circle
            key={`${x}-${y}`}
            className="sc-town-light"
            cx={x}
            cy={y}
            r={r}
            data-breathe={breathe}
            style={
            breathe ? ({ "--dur": `${dur}s`, "--delay": `${delay}s` } as React.CSSProperties) : undefined
          }
          />
        ))}
      </svg>
    </>
  );
}
