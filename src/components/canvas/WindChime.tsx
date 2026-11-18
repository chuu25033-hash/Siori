/**
 * 軒先の江戸風鈴。ガラスの椀・内側の舌・朝顔の絵付け・短冊を、有機的な曲線で描く。
 * 全体と短冊を別周期で揺らし、不規則に見せる。
 */
export function WindChime() {
  return (
    <svg className="sc-chime absolute left-[70%] h-auto w-[clamp(46px,4.4vw,76px)]" viewBox="0 0 60 170" overflow="visible">
      <defs>
        <linearGradient id="sc-chime-glass" x1="0" y1="0" x2="0" y2="1">
          <stop className="sc-chime-glass-stop-top" offset="0" />
          <stop className="sc-chime-glass-stop-bottom" offset="1" />
        </linearGradient>
      </defs>
      <g className="sc-sway">
        <path className="sc-string sc-shape sc-w-kin" strokeWidth={0.9} d="M30 0 C30.6 8 29.4 16 30 25" />
        {/* ガラスの椀 */}
        <path
          className="sc-chime-glass sc-shape sc-w-kin"
          d="M30 25 C41.5 25 47.6 33.5 48.4 45.5 C48.8 51.5 49.4 54.5 50.6 57 C44 58.6 16 58.6 9.4 57 C10.6 54.5 11.2 51.5 11.6 45.5 C12.4 33.5 18.5 25 30 25 Z"
        />
        {/* 朝顔の絵付け */}
        <path
          className="sc-chime-petal sc-shape sc-w-midori"
          d="M36.5 39.5 C39.8 38.6 42.6 41.2 41.9 44.4 C41.3 47.5 37.9 48.8 35.3 47.3 C33.1 46 32.6 42.9 34.2 41 C34.8 40.3 35.6 39.8 36.5 39.5 Z M22.4 45.6 C24.6 45.1 26.4 46.9 25.9 49 C25.4 51 23.1 51.8 21.4 50.8 C19.9 49.9 19.7 47.8 20.8 46.6 C21.2 46.1 21.8 45.8 22.4 45.6 Z"
        />
        <path
          className="sc-chime-leaf sc-shape sc-w-midori"
          d="M28.2 37 C30.6 35.4 33.4 36.2 33.8 38 C31.6 39.6 29.2 39.4 28.2 37 Z M26.6 42.4 C25 44.6 25.6 46.6 27 47 C28.2 45.2 28.2 43.2 26.6 42.4 Z"
        />
        <path className="sc-chime-highlight" strokeWidth={1.2} strokeLinecap="round" d="M18.6 33.5 C16.2 38.5 15.4 45 15.8 51" />
        <path className="sc-chime-rim sc-shape sc-w-kin" strokeWidth={0.9} d="M9.6 57 C16 59.4 44 59.4 50.4 57" />
        <ellipse className="sc-chime-clapper sc-shape sc-w-kin" cx={30} cy={25} rx={2.8} ry={1.3} />
        {/* 舌と、短冊へ続く糸 */}
        <path className="sc-string sc-shape sc-w-kin" strokeWidth={0.7} d="M30 27 L30 56 C30.4 70 29.6 82 30 94" />
        <path className="sc-chime-clapper sc-shape sc-w-kin" d="M27.6 55.5 L32.4 55.5 L32 63 C31 63.8 29 63.8 28 63 Z" />
        <g className="sc-sway-tanzaku">
          <path
            className="sc-tanzaku sc-shape sc-w-kin"
            d="M22.4 94 L37.6 94 L38.4 150 C38.6 152.8 35.8 154.4 33.2 153.6 C29.4 152.6 25.6 153.4 22.6 152.2 Z"
          />
          <path className="sc-tanzaku-ink" strokeWidth={1.1} strokeLinecap="round" d="M30.4 104 C29.2 111 31.2 117 29.8 125 M27.6 131 C29.6 130.4 31.4 130.6 32.8 131.6" />
        </g>
      </g>
    </svg>
  );
}
