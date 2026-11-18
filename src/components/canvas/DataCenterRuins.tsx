/**
 * 山の向こうのデータセンター遺構（第4章以降のみ描画。CLAUDE.md §4.3.2）。
 * 塔の根元は遠景の稜線に隠れる前提で、稜線より奥に置く。
 */
export function DataCenterRuins() {
  return (
    <g className="sc-reveal">
      {/* 中央の主塔 */}
      <path className="sc-ruins sc-shape" d="M1040 430 L1052 210 L1076 210 L1088 430 Z" />
      <rect className="sc-ruins sc-shape" x={1046} y={250} width={36} height={6} />
      <rect className="sc-ruins sc-shape" x={1043} y={300} width={42} height={6} />
      <path className="sc-ruins-line sc-shape" strokeWidth={2} d="M1064 210 L1064 150 M1064 168 L1048 176 M1064 182 L1082 190" />
      {/* 左右の副塔 */}
      <rect className="sc-ruins sc-shape" x={968} y={290} width={30} height={150} />
      <rect className="sc-ruins sc-shape" x={1124} y={270} width={26} height={170} />
      <path className="sc-ruins-line sc-shape" strokeWidth={1.5} d="M983 290 L983 250 M1137 270 L1137 226" />
      {/* 格子状のアンテナ鉄塔 */}
      <path
        className="sc-ruins-line sc-shape"
        strokeWidth={1.4}
        d="M1190 420 L1206 280 L1222 420 M1194 380 L1218 380 M1198 340 L1214 340 M1202 305 L1210 305 M1194 380 L1214 340 M1218 380 L1198 340"
      />
      {/* 傾いたパラボラアンテナ */}
      <path className="sc-ruins sc-shape" d="M900 360 A 30 30 0 0 1 952 330 L 930 352 Z" />
      <path className="sc-ruins-line sc-shape" strokeWidth={2} d="M928 352 L 936 420" />
    </g>
  );
}
