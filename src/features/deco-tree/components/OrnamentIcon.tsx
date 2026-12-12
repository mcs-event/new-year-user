import type { ReactNode } from "react";
import type { OrnamentKind } from "../types";

// Чимэглэлүүд — гацууртай (PixelTree) ижил low-poly хэв маяг: тал (facet) бүр гэрлээс хамаарч
// цайвар/бараан, бараан хүрээтэй. Гэрэл зүүн дээрээс тусна. viewBox нь 40×40.

type Tone = { shadow: string; base: string; light: string; edge: string };
const RED: Tone = { shadow: "#7e1622", base: "#c8323c", light: "#ef6a63", edge: "#5a0f18" };
const GOLD: Tone = { shadow: "#a8781c", base: "#e8b54a", light: "#ffe58a", edge: "#7a5512" };
const GREEN: Tone = { shadow: "#1d5a3f", base: "#2f7d5b", light: "#4fa36d", edge: "#0f3324" };
const THREAD = "rgba(255, 241, 214, 0.75)";

/** Гэрэл зүүн дээрээс: гадагш харсан чиглэлийн (радиан, дэлгэцийн y доошоо) гэрэлтүүлэг 0…1 */
function lightAt(angle: number) {
  return Math.max(0, Math.cos(angle) * -0.6 + Math.sin(angle) * -0.8);
}
function toneAt(tone: Tone, light: number) {
  return light > 0.6 ? tone.light : light > 0.15 ? tone.base : tone.shadow;
}
const point = (cx: number, cy: number, radius: number, angle: number) =>
  `${(cx + Math.cos(angle) * radius).toFixed(2)},${(cy + Math.sin(angle) * radius).toFixed(2)}`;

function Thread({ to }: { to: number }) {
  return <line x1="20" y1="0" x2="20" y2={to} stroke={THREAD} strokeWidth="0.8" />;
}

/** 8 талт бөмбөлөг: голдоо хавтгай тал, эргэн тойронд 8 налуу тал */
function Bauble() {
  const cx = 20;
  const cy = 24;
  const outer = 13;
  const inner = 6.5;
  const step = Math.PI / 4;
  return <>
    <Thread to={8} />
    <rect x="16.5" y="7" width="7" height="4" rx="1" fill={GOLD.base} stroke={GOLD.edge} strokeWidth="0.8" />
    {Array.from({ length: 8 }, (_, i) => {
      const from = i * step + step / 2;
      const to = from + step;
      const facing = (from + to) / 2;
      const points = [point(cx, cy, inner, from), point(cx, cy, outer, from), point(cx, cy, outer, to), point(cx, cy, inner, to)];
      return <polygon key={i} points={points.join(" ")} fill={toneAt(RED, lightAt(facing))} stroke={toneAt(RED, lightAt(facing))} strokeWidth="0.3" />;
    })}
    <polygon points={Array.from({ length: 8 }, (_, i) => point(cx, cy, inner, i * step + step / 2)).join(" ")} fill={RED.light} />
    <polygon points={`${point(cx, cy, inner, Math.PI + step / 2)} ${point(cx, cy, outer - 2, Math.PI + step / 2)} ${point(cx, cy, outer - 2, Math.PI + step * 1.5)}`} fill="#fff1d6" opacity="0.75" />
    <polygon points={Array.from({ length: 8 }, (_, i) => point(cx, cy, outer, i * step + step / 2)).join(" ")} fill="none" stroke={RED.edge} strokeWidth="1.1" strokeLinejoin="round" />
  </>;
}

/** Таван хошуут од: хошуу бүр хоёр талтай (налуу ирмэг) */
function Star() {
  const cx = 20;
  const cy = 22;
  const facets: ReactNode[] = [];
  const outline: string[] = [];
  for (let i = 0; i < 5; i++) {
    const tip = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    for (const side of [-1, 1]) {
      const notch = tip + (side * Math.PI) / 5;
      const facing = tip + (side * Math.PI) / 10;
      facets.push(<polygon key={`${i}${side}`} points={`${cx},${cy} ${point(cx, cy, 15, tip)} ${point(cx, cy, 6.5, notch)}`}
        fill={toneAt(GOLD, lightAt(facing))} stroke={toneAt(GOLD, lightAt(facing))} strokeWidth="0.3" />);
    }
    outline.push(point(cx, cy, 15, tip), point(cx, cy, 6.5, tip + Math.PI / 5));
  }
  return <>
    <Thread to={8} />
    {facets}
    <polygon points={outline.join(" ")} fill="none" stroke={GOLD.edge} strokeWidth="1.1" strokeLinejoin="round" />
  </>;
}

/** Хонх: зүүн тал гэрэлтэй, баруун нь сүүдэртэй, дээр нь улаан зангиа */
function Bell() {
  const left = "M20 10 C13 10 11 16 11 22 L10 28 C9 30 8 31 7 32 L20 32 Z";
  const right = "M20 10 C27 10 29 16 29 22 L30 28 C31 30 32 31 33 32 L20 32 Z";
  const whole = "M20 10 C13 10 11 16 11 22 L10 28 C9 30 8 31 7 32 L33 32 C32 31 31 30 30 28 L29 22 C29 16 27 10 20 10 Z";
  return <>
    <Thread to={9} />
    <circle cx="20" cy="34" r="2.6" fill={GOLD.shadow} stroke={GOLD.edge} strokeWidth="0.8" />
    <path d={left} fill={GOLD.light} />
    <path d={right} fill={GOLD.base} />
    <path d="M7 32 L33 32 L31.5 29.5 L8.5 29.5 Z" fill={GOLD.shadow} />
    <path d={whole} fill="none" stroke={GOLD.edge} strokeWidth="1.1" strokeLinejoin="round" />
    <path d="M20 10 L13.5 6 L14 12 Z M20 10 L26.5 6 L26 12 Z" fill={RED.base} stroke={RED.edge} strokeWidth="0.8" strokeLinejoin="round" />
    <circle cx="20" cy="10" r="1.6" fill={RED.light} stroke={RED.edge} strokeWidth="0.7" />
  </>;
}

/** Бэлэг: шоо (урд, хажуу, дээд тал), тууз, зангиа */
function Gift() {
  return <>
    <Thread to={10} />
    <rect x="8" y="19" width="17" height="16" fill={GREEN.base} />
    <polygon points="25,19 32,14 32,30 25,35" fill={GREEN.shadow} />
    <polygon points="8,19 15,14 32,14 25,19" fill={GREEN.light} />
    <rect x="15.3" y="19" width="2.6" height="16" fill={RED.base} />
    <polygon points="15.3,19 22.3,14 24.9,14 17.9,19" fill={RED.light} />
    <polygon points="25,26 32,21 32,23.6 25,28.6" fill={RED.shadow} />
    <path d="M8 19 L15 14 L32 14 L32 30 L25 35 L8 35 Z M25 19 L25 35 M8 19 L25 19 L32 14" fill="none" stroke={GREEN.edge} strokeWidth="1" strokeLinejoin="round" />
    <ellipse cx="17.5" cy="12" rx="4" ry="2.2" transform="rotate(-25 17.5 12)" fill={RED.base} stroke={RED.edge} strokeWidth="0.8" />
    <ellipse cx="23.5" cy="12" rx="4" ry="2.2" transform="rotate(25 23.5 12)" fill={RED.light} stroke={RED.edge} strokeWidth="0.8" />
    <circle cx="20.5" cy="13.5" r="1.6" fill={RED.base} stroke={RED.edge} strokeWidth="0.7" />
  </>;
}

/** Чихрэн таяг: улаан цагаан судалтай */
function Candy() {
  const cane = "M24 37 L24 15 A6 6 0 0 0 12 15 L12 17";
  return <>
    <Thread to={9} />
    <path d={cane} fill="none" stroke={RED.edge} strokeWidth="7.6" strokeLinecap="round" />
    <path d={cane} fill="none" stroke="#fff8ee" strokeWidth="5.6" strokeLinecap="round" />
    <path d={cane} fill="none" stroke={RED.base} strokeWidth="5.6" strokeDasharray="2.6 2.6" />
    <path d="M22.6 36 L22.6 15.5" fill="none" stroke="rgba(255, 255, 255, 0.55)" strokeWidth="0.9" strokeLinecap="round" />
  </>;
}

/** Цасан ширхэг: 6 салаа, салаа бүр хоёр мөчиртэй */
function Snowflake() {
  const cx = 20;
  const cy = 22;
  const arms = Array.from({ length: 6 }, (_, i) => {
    const angle = (i * Math.PI) / 3 - Math.PI / 2;
    const knotX = cx + Math.cos(angle) * 8.5;
    const knotY = cy + Math.sin(angle) * 8.5;
    const knot = `${knotX.toFixed(2)},${knotY.toFixed(2)}`;
    const branch = (turn: number) => `M${knot} L${point(knotX, knotY, 4.2, angle + turn)}`;
    return `M${cx},${cy} L${point(cx, cy, 14, angle)} ${branch(-Math.PI / 4)} ${branch(Math.PI / 4)}`;
  }).join(" ");
  return <>
    <Thread to={8} />
    <path d={arms} fill="none" stroke="#2d5d93" strokeWidth="3.8" strokeLinecap="round" />
    <path d={arms} fill="none" stroke="#cfeaff" strokeWidth="2" strokeLinecap="round" />
    <polygon points={Array.from({ length: 6 }, (_, i) => point(cx, cy, 3, (i * Math.PI) / 3)).join(" ")} fill="#ffffff" stroke="#2d5d93" strokeWidth="0.8" />
  </>;
}

/** Өвлийн өвгөний малгай: унжсан улаан үзүүр, цагаан үстэй зах, бөмбөлөг */
function Hat() {
  const body = "M9 30 L14 17 C16 11 21 8 27 9 C31 10 33 13 33 17 L29.5 15.5 C26.5 14.5 24.5 16 24.5 19.5 L30 30 Z";
  return <>
    <Thread to={9} />
    <path d={body} fill={RED.base} />
    <path d="M9 30 L14 17 C16 11 19.5 9 23 8.6 C19.5 12 18 18 18 30 Z" fill={RED.light} />
    <path d="M24.5 19.5 L30 30 L25 30 C25 25 24 22 24.5 19.5 Z" fill={RED.shadow} />
    <path d={body} fill="none" stroke={RED.edge} strokeWidth="1" strokeLinejoin="round" />
    <rect x="6" y="28" width="28" height="7.5" rx="3.75" fill="#f4f7fb" stroke="#7d8ca6" strokeWidth="0.9" />
    <rect x="8" y="29.6" width="13" height="2" rx="1" fill="#ffffff" />
    <circle cx="33" cy="18" r="3.6" fill="#f4f7fb" stroke="#7d8ca6" strokeWidth="0.9" />
    <circle cx="32" cy="17" r="1.2" fill="#ffffff" />
  </>;
}

/** Шампаны хундага: хоёр хундага тулгаж буй, дээр нь оч */
function Champagne() {
  const flute = (x: number, tilt: number) => (
    <g transform={`translate(${x} 9) rotate(${tilt})`}>
      <path d="M-4.6 4 L4.6 4 L3.6 14 C3.1 17 1.6 18 0 18 C-1.6 18 -3.1 17 -3.6 14 Z" fill={GOLD.base} />
      <path d="M-4.6 4 L-0.5 4 L-0.5 18 C-1.6 18 -3.1 17 -3.6 14 Z" fill={GOLD.light} />
      <circle cx="1.5" cy="12" r="0.7" fill="#fff8e0" />
      <circle cx="-1" cy="8.5" r="0.55" fill="#fff8e0" />
      <circle cx="2" cy="7" r="0.45" fill="#fff8e0" />
      <path d="M-5 0 L5 0 L3.6 14 C3.1 17 1.6 18 0 18 C-1.6 18 -3.1 17 -3.6 14 Z" fill="rgba(220, 240, 255, 0.18)" stroke="#5d6f8c" strokeWidth="0.9" strokeLinejoin="round" />
      <line x1="0" y1="18" x2="0" y2="26" stroke="#5d6f8c" strokeWidth="1.3" />
      <ellipse cx="0" cy="26.4" rx="4.2" ry="1.3" fill="#dcecff" stroke="#5d6f8c" strokeWidth="0.8" />
    </g>
  );
  return <>
    <Thread to={6} />
    {flute(15.5, 14)}
    {flute(24.5, -14)}
    <path d="M20 2.5 L21 6 L24.5 7 L21 8 L20 11.5 L19 8 L15.5 7 L19 6 Z" fill={GOLD.light} stroke={GOLD.edge} strokeWidth="0.6" strokeLinejoin="round" />
  </>;
}

/** 20,000₮-ийн дэвсгэрт (хялбаршуулсан): ногоон суурь, ягаан хүрээ, хөрөг, тоо — алтан хавчаартай */
function Money() {
  return <>
    <Thread to={12} />
    <g transform="rotate(-8 20 22)">
      <rect x="2" y="13" width="36" height="18" rx="1.2" fill="#d6efc8" stroke="#4d6a45" strokeWidth="0.9" />
      <rect x="2.45" y="13.45" width="35.1" height="3" fill="#7b2d5e" />
      <rect x="2.45" y="16.4" width="4" height="14.15" fill="#c2456f" />
      <path d="M3.4 18 H5.6 M3.4 20 H5.6 M3.4 22 H5.6 M3.4 24 H5.6 M3.4 26 H5.6 M3.4 28 H5.6" stroke="#f3b6cf" strokeWidth="0.6" />
      <ellipse cx="14" cy="23" rx="5.2" ry="5.8" fill="#bfd2b8" stroke="#7b2d5e" strokeWidth="0.6" />
      <circle cx="14" cy="21.4" r="2.3" fill="#5f7466" />
      <path d="M9.6 28.2 C10 25.6 11.8 24.4 14 24.4 C16.2 24.4 18 25.6 18.4 28.2 Z" fill="#5f7466" />
      <circle cx="24.5" cy="22.5" r="2.1" fill="none" stroke="#c2456f" strokeWidth="0.7" />
      <text x="36.6" y="21.4" textAnchor="end" fontSize="5" fontWeight="800" fontFamily="Georgia, serif" fill="#9e1f55">20000</text>
      <ellipse cx="32" cy="26.6" rx="3.4" ry="2.1" fill="#c9b3dd" />
      <path d="M7.5 29.4 H28" stroke="#7b2d5e" strokeWidth="0.5" strokeDasharray="1 0.6" />
    </g>
    <rect x="17.5" y="10.5" width="5" height="5" rx="1" fill={GOLD.base} stroke={GOLD.edge} strokeWidth="0.8" />
  </>;
}

const ICONS: Record<OrnamentKind, () => ReactNode> = {
  bauble: Bauble,
  star: Star,
  bell: Bell,
  gift: Gift,
  candy: Candy,
  snow: Snowflake,
  hat: Hat,
  champagne: Champagne,
  money: Money,
};

export default function OrnamentIcon({ kind, size = 26 }: { kind: OrnamentKind; size?: number }) {
  const Icon = ICONS[kind] ?? Bauble;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <Icon />
    </svg>
  );
}
