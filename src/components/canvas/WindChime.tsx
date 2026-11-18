/** 軒先の風鈴。全体と短冊を別周期で揺らし、不規則に見せる */
export function WindChime() {
  return (
    <svg className="absolute top-[8.6%] left-[70%] h-auto w-[clamp(36px,3.6vw,60px)]" viewBox="0 0 56 150">
      <g className="sc-sway">
        <path className="sc-string sc-shape sc-w-kin" strokeWidth={1} d="M28 0 L28 24" />
        <path className="sc-chime-glass sc-shape sc-w-kin" d="M12 50 C12 32 18 24 28 24 C38 24 44 32 44 50 Z" />
        <path
          className="sc-chime-pattern sc-shape sc-w-midori"
          d="M16 42 C20 38 24 44 28 40 C32 36 36 42 40 38 L41 44 C36 47 32 42 28 46 C24 49 20 44 15 47 Z"
        />
        <path className="sc-string sc-shape sc-w-kin" strokeWidth={0.8} d="M28 50 L28 82" />
        <g className="sc-sway-tanzaku">
          <rect className="sc-tanzaku sc-shape sc-w-kin" x={20} y={82} width={16} height={56} rx={1} />
        </g>
      </g>
    </svg>
  );
}
