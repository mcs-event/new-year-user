import type { CSSProperties, ReactNode } from "react";
import styles from "./new-year.module.css";

const cityBlocks = [
  { x: -14, roof: 38, color: "#4b8493" },
  { x: 136, roof: 43, color: "#6478a4" },
  { x: -25, roof: 24, color: "#2f8a68" },
  { x: 147, roof: 29, color: "#2c7682" },
  { x: -36, roof: 48, color: "#ad8e72" },
  { x: 158, roof: 47, color: "#ae7d73" },
  { x: -47, roof: 32, color: "#5473a5" },
  { x: 169, roof: 35, color: "#8263a0" },
  { x: -58, roof: 54, color: "#6c6298" },
  { x: 180, roof: 51, color: "#789180" },
  { x: -4, roof: 49, color: "#ad7967" },
  { x: 191, roof: 40, color: "#4e768f" },
];

export function Skyline({ n = 5, growing = false, active = false }: { n?: number; growing?: boolean; active?: boolean }) {
  const parts = [
    <g key="tower">
      <rect x="40" y="58" width="30" height="14" fill="#f3f2ee" /><rect x="44" y="62" width="16" height="7" fill="#c8323c" />
      <rect x="43" y="12" width="16" height="46" fill="#2c7682" /><rect x="59" y="8" width="5" height="50" fill="#f3f2ee" />
      {[20, 32, 44].map((y) => <rect key={y} x="43" y={y} width="16" height="1.5" fill="#f1f1ec" />)}
      <rect x="42" y="10.5" width="18" height="2" fill="#f4f7fb" /><rect x="58" y="6.5" width="7" height="2" fill="#f4f7fb" />
    </g>,
    <g key="green"><rect x="27" y="24" width="13" height="48" fill="#2f8a68" /><rect x="26" y="22.5" width="15" height="2" fill="#f4f7fb" /></g>,
    <g key="hall">
      <rect x="72" y="52" width="22" height="20" fill="#ece8dc" /><path d="M76 52 a7 7 0 0 1 14 0z" fill="#7d8a9c" />
      <path d="M78.5 47 a4.6 3 0 0 1 9 0z" fill="#f4f7fb" />{[75, 80, 85, 90].map((x) => <rect key={x} x={x} y="58" width="2" height="12" fill="#5a6678" />)}
    </g>,
    <g key="tree">
      {growing && <>
        <rect x="2" y="57" width="10" height="15" fill="#aa8067" />
        <path d="M1 57 7 49l6 8z" fill="#f3f2ee" />
        <rect x="5" y="62" width="3" height="4" fill="#ffe6a7" />
      </>}
      <rect x="15" y="66" width="3" height="6" fill="#4a3626" /><path d="M16.5 40 L26 66 H7z" fill="#1f4a35" />
      <path d="M16.5 40 L19.5 48 H13.5z" fill="#f4f7fb" /><rect x="15.5" y="37" width="2" height="2" fill="#ffd34d" />
    </g>,
    <g key="blocks">
      <rect x="97" y="34" width="18" height="38" fill="#d9d2c4" /><rect x="96" y="32.5" width="20" height="2" fill="#f4f7fb" />
      {[40, 47, 54, 61].map((y) => [100, 105, 110].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="3" height="3" fill="#3b4656" />))}
      <rect x="116" y="58" width="12" height="14" fill="#c9a874" /><rect x="115" y="56.5" width="14" height="2" fill="#f4f7fb" />
    </g>,
  ];
  const buildings = [...parts, ...cityBlocks.map(({ x, roof, color }) => <g key={x}>
    <rect x={x} y={roof} width="9" height={72 - roof} fill={color} />
    <rect x={x - 1} y={roof - 2} width="11" height="2" fill="#f4f7fb" />
    {Array.from({ length: Math.floor((69 - roof) / 7) }, (_, floor) =>
      <path key={floor} d={`M${x + 2} ${roof + 4 + floor * 7}h2v2h-2zm4 0h2v2h-2z`} fill="#ffe6a7" />,
    )}
  </g>)];
  return <svg className={styles.skyline} data-growing={growing || undefined}
    viewBox={growing ? "-62 0 266 76" : "0 0 132 76"} shapeRendering="crispEdges" aria-hidden="true">
    {buildings.slice(0, n).map((part, index) =>
      <g key={part.key} className={active && index === n - 1 ? styles.pop : undefined}>{part}</g>,
    )}
    <rect x={growing ? -62 : 0} y="72" width={growing ? 266 : 132} height="4" fill="#f4f7fb" />
  </svg>;
}

export default function RecapCitySlide({ index, total, active, children, kind }: {
  index: number;
  total: number;
  active: boolean;
  children: ReactNode;
  kind?: "company" | "cover";
}) {
  return <section className={styles.slide} data-index={index} data-kind={kind}
    style={{ "--t": `${Math.round(index * 100 / Math.max(1, total - 1))}%` } as CSSProperties}>
    <div className={styles.slideCard}>{children}</div>
    <Skyline n={index + 1} growing active={active} />
  </section>;
}
