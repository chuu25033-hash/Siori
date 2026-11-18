const RAFTER_COUNT = 40;

/**
 * 軒裏：逆光で黒く沈んだ垂木が、わずかに中央へ収束して並ぶ。
 * 下端の鼻隠しにだけ外光の細いリムライトが乗る。影は CSS の drop-shadow（静止要素）。
 */
export function Eave() {
  const rafters = Array.from({ length: RAFTER_COUNT + 1 }, (_, i) => {
    const x = (i / RAFTER_COUNT) * 1600;
    return `M${x} 0 L${x + (x - 800) * 0.035} 70`;
  }).join(" ");

  return (
    <svg className="sc-eave absolute inset-x-0 top-0 w-full" viewBox="0 0 1600 100" preserveAspectRatio="none">
      <rect className="sc-eave-under sc-shape sc-w-kin" x={0} y={0} width={1600} height={72} />
      <path className="sc-rafter sc-shape sc-w-kin" vectorEffect="non-scaling-stroke" strokeWidth={2} d={rafters} />
      <rect className="sc-eave-beam sc-shape sc-w-kin" x={0} y={70} width={1600} height={24} />
      <path className="sc-rim" vectorEffect="non-scaling-stroke" strokeWidth={1} d="M0 93.5 L1600 93.5" />
    </svg>
  );
}
