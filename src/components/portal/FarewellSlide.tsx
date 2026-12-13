import { noBreak } from "./profile";
import { Props } from "./ShowSet";
import styles from "./new-year.module.css";

export function Skyline({ n = 5 }: { n?: number }) {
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
      <rect x="15" y="66" width="3" height="6" fill="#4a3626" /><path d="M16.5 40 L26 66 H7z" fill="#1f4a35" />
      <path d="M16.5 40 L19.5 48 H13.5z" fill="#f4f7fb" /><rect x="15.5" y="37" width="2" height="2" fill="#ffd34d" />
    </g>,
    <g key="blocks">
      <rect x="97" y="34" width="18" height="38" fill="#d9d2c4" /><rect x="96" y="32.5" width="20" height="2" fill="#f4f7fb" />
      {[40, 47, 54, 61].map((y) => [100, 105, 110].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="3" height="3" fill="#3b4656" />))}
      <rect x="116" y="58" width="12" height="14" fill="#c9a874" /><rect x="115" y="56.5" width="14" height="2" fill="#f4f7fb" />
    </g>,
  ];
  return <svg className={styles.skyline} viewBox="0 0 132 76" shapeRendering="crispEdges" aria-hidden="true">
    {parts.slice(0, n).map((p, i) => <g key={i} className={styles.pop}>{p}</g>)}
    <rect x="0" y="72" width="132" height="4" fill="#f4f7fb" />
  </svg>;
}

export default function FarewellSlide({ name, index }: { name: string; index?: number }) {
  return <section className={styles.slide} data-variant="call" data-index={index}>
    <i className={styles.drapeSide} aria-hidden="true" />
    <i className={styles.drapeSide} data-right aria-hidden="true" />
    <div className={styles.slideCard}>
      <strong className={styles.farewellTitle}>Баярлалаа, {noBreak(name)}!</strong>
      <p className={styles.farewellNote}>Ирэх жил дахин уулзацгаая ✦</p>
      <Props />
    </div>
    <Skyline />
  </section>;
}
