import { useId, type ReactNode } from "react";
import type { OrnamentKind } from "../types";

// Чимэглэлүүд — хүүхдийн зургийн ном шиг хэв маяг: зузаан хар хүрээ, тод хавтгай өнгө, цагаан гялбаа,
// дээрээ өлгөх цагираг. viewBox нь 40×40.
// Хэд хэдэн дүрс нийлж нэг хэлбэр болох газар (үүл шиг зах, цасан хүн) эхлээд бүгдийг хар өнгөөр
// томоор, дараа нь өнгөөр нь зурна — ингэвэл хооронд нь зураасгүй, нэг гадна хүрээтэй харагдана.

const OUT = "#1f1a1c";
const RED = { base: "#e53935", shade: "#c62828" };
const GREEN = { base: "#43a047", shade: "#2e7d32", light: "#66bb6a" };
const YELLOW = { base: "#fdd835", shade: "#f9a825" };
const BLUE = { base: "#1e88e5", shade: "#1565c0" };
const BROWN = { base: "#d08a4c", shade: "#b06a32" };
const WHITE = "#ffffff";
const BLUSH = "#f48fb1";
const THREAD = "rgba(255, 241, 214, 0.75)";
const LINE = 1.3;

/** Модноос унжих утас: (20, 0)-ээс цагирагийн орой хүртэл */
function Thread({ x = 20, to }: { x?: number; to: number }) {
  return <line x1="20" y1="0" x2={x} y2={to} stroke={THREAD} strokeWidth="0.8" />;
}

/** Өлгөх цагираг: хар хүрээтэй цагаан бөгж, голоороо нүхтэй */
function Loop({ x = 20, y }: { x?: number; y: number }) {
  return <>
    <circle cx={x} cy={y} r="2.2" fill="none" stroke={OUT} strokeWidth="2.8" />
    <circle cx={x} cy={y} r="2.2" fill="none" stroke={WHITE} strokeWidth="1.1" />
  </>;
}

/** Бөмбөлөг: улаан, шар долгионтой судал, шар малгай */
function Bauble() {
  return <>
    <Thread to={4.2} />
    <Loop y={6.4} />
    <rect x="15.4" y="8.4" width="9.2" height="5" rx="1.4" fill={YELLOW.base} stroke={OUT} strokeWidth={LINE} />
    <ellipse cx="20" cy="25" rx="13.6" ry="12.2" fill={RED.base} stroke={OUT} strokeWidth={LINE} />
    <path d="M6.6 22.6 C12 19.4 16.6 25 20 22.8 C23.4 20.6 28 19.4 33.4 22.6 L33.5 26.6 C28 23.8 23.6 25 20 27 C16.4 29 12 23.8 6.5 26.6 Z" fill={YELLOW.base} stroke={OUT} strokeWidth="0.9" strokeLinejoin="round" />
    <ellipse cx="13.6" cy="18.4" rx="3.4" ry="2" transform="rotate(-30 13.6 18.4)" fill={WHITE} opacity="0.85" />
  </>;
}

/** Чихрэн таяг: улаан цагаан судалтай, ногоон зангиатай — урагшаа хазайсан */
function Candy() {
  const cane = "M24.5 32 L24.5 17.5 A6.5 6.5 0 0 0 11.5 17.5 L11.5 19.5";
  return <>
    <Thread x={23.8} to={1.6} />
    <g transform="rotate(18 20 22)">
      <Loop x={18} y={3.4} />
      <path d={cane} fill="none" stroke={OUT} strokeWidth="12" strokeLinecap="round" />
      <path d={cane} fill="none" stroke={WHITE} strokeWidth="9.4" strokeLinecap="round" />
      <path d={cane} fill="none" stroke={RED.base} strokeWidth="9.4" strokeDasharray="3.6 3.6" />
      {/* Ногоон зангиа (таягийг хэт халхлахгүйн тулд жижигрүүлсэн) */}
      <g transform="translate(0.5 0) translate(24 25.4) scale(0.8) translate(-24 -25.4)">
      <path d="M23 26 L19.6 31.4 L22 30.8 L22.6 33 Z M25 26 L28.4 31.4 L26 30.8 L25.4 33 Z" fill={GREEN.base} stroke={OUT} strokeWidth="1" strokeLinejoin="round" />
      <ellipse cx="20.2" cy="24.4" rx="3.8" ry="2.6" transform="rotate(-15 20.2 24.4)" fill={GREEN.base} stroke={OUT} strokeWidth="1" />
      <ellipse cx="27.8" cy="24.4" rx="3.8" ry="2.6" transform="rotate(15 27.8 24.4)" fill={GREEN.base} stroke={OUT} strokeWidth="1" />
      <circle cx="24" cy="25.4" r="1.9" fill={GREEN.light} stroke={OUT} strokeWidth="1" />
      </g>
    </g>
  </>;
}

/** Цасан хүн: хоёр бөмбөрцөг нэг хүрээтэй, ягаан хацар, луувангийн хамар, цэнхэр ороолт */
function Snowman() {
  return <>
    <Thread to={4.4} />
    <Loop y={6.6} />
    <ellipse cx="20" cy="28.4" rx={10.6 + LINE / 2} ry={9.4 + LINE / 2} fill={OUT} />
    <ellipse cx="20" cy="15.6" rx={7.8 + LINE / 2} ry={7 + LINE / 2} fill={OUT} />
    <ellipse cx="20" cy="28.4" rx="10.6" ry="9.4" fill={WHITE} />
    <ellipse cx="20" cy="15.6" rx="7.8" ry="7" fill={WHITE} />
    <circle cx="17.2" cy="14.6" r="1.1" fill={OUT} />
    <circle cx="22.8" cy="14.6" r="1.1" fill={OUT} />
    <ellipse cx="15" cy="17.4" rx="1.3" ry="0.8" fill={BLUSH} />
    <ellipse cx="25" cy="17.4" rx="1.3" ry="0.8" fill={BLUSH} />
    <path d="M20 16 L24.6 17.3 L20 18.3 Z" fill="#fb8c00" stroke={OUT} strokeWidth="0.6" strokeLinejoin="round" />
    <path d="M18.6 19.4 Q20 20.4 21.4 19.4" fill="none" stroke={OUT} strokeWidth="0.7" strokeLinecap="round" />
    <path d="M11.6 21 C16 23.4 24 23.4 28.4 21 C29.2 22.2 29 23.8 28 24.6 C23.4 26.4 16.6 26.4 12 24.6 C11 23.8 10.8 22.2 11.6 21 Z" fill={BLUE.base} stroke={OUT} strokeWidth="1" />
    <path d="M23 25 L27.2 24.4 L26.8 30.8 C26.2 31.6 24.6 31.6 24 30.8 Z" fill={BLUE.shade} stroke={OUT} strokeWidth="1" strokeLinejoin="round" />
    <circle cx="20" cy="29.4" r="1.1" fill={OUT} />
    <circle cx="20" cy="33" r="1.1" fill={OUT} />
  </>;
}

/** Оймс: улаан, үүл шиг цагаан зах, цагаан хуруу ба өсгий, цасан ширхэг */
function Stocking() {
  const body = "M12 12 L28 12 L28 24.6 C28 31.4 24 36.6 17 36.6 L10.6 36.6 C6.6 36.6 4.6 34 4.6 31 C4.6 27.8 7 25.8 10 25.6 L12 25.4 Z";
  const cuff = [10.8, 14.4, 18, 21.6, 25.2, 28.8];
  const flake = "M20 17.6 V25 M16.8 19.4 L23.2 23.2 M16.8 23.2 L23.2 19.4";
  return <>
    <Thread to={3.2} />
    <g transform="translate(2.8 0)">
      <Loop x={17.2} y={5.2} />
      <path d={body} fill={RED.base} stroke={OUT} strokeWidth={LINE} strokeLinejoin="round" />
      <path d="M10.6 36.6 C6.6 36.6 4.6 34 4.6 31 C4.6 27.8 7 25.8 10 25.6 C8.8 28.6 9.2 32.8 12.4 36.6 Z" fill={WHITE} stroke={OUT} strokeWidth="1" strokeLinejoin="round" />
      <path d="M28 24.6 C28 28.4 26.6 31.8 24 34 C22.2 31.6 22.2 27.4 23.8 24.6 Z" fill={WHITE} stroke={OUT} strokeWidth="1" strokeLinejoin="round" />
      <path d={flake} stroke={WHITE} strokeWidth="1.1" strokeLinecap="round" />
      {/* Үүл шиг зах: эхлээд хар, дараа нь цагаан */}
      {cuff.map((x) => <circle key={`o${x}`} cx={x} cy="10.2" r={3 + LINE / 2} fill={OUT} />)}
      <rect x={9.8 - LINE / 2} y={9.4 - LINE / 2} width={20.4 + LINE} height={5.6 + LINE} rx="2.8" fill={OUT} />
      {cuff.map((x) => <circle key={x} cx={x} cy="10.2" r="3" fill={WHITE} />)}
      <rect x="9.8" y="9.4" width="20.4" height="5.6" rx="2.8" fill={WHITE} />
    </g>
  </>;
}

/** Тууз: хоёр бөндгөр гогцоо, голдоо зангилаа, доошоо унжсан сэрээтэй үзүүртэй хоёр сүүл */
function Bow() {
  const tails = "M17.2 18.6 L11.4 33.8 L14.6 32.4 L16.2 35.8 L21 19.8 Z M22.8 18.6 L28.6 33.8 L25.4 32.4 L23.8 35.8 L19 19.8 Z";
  const left = "M20 17 C16 11.6 8.4 7.8 5.6 12.2 C3.4 16.2 5.4 23 10.6 23.4 C14.2 23.6 17.6 20.2 20 17 Z";
  const right = "M20 17 C24 11.6 31.6 7.8 34.4 12.2 C36.6 16.2 34.6 23 29.4 23.4 C25.8 23.6 22.4 20.2 20 17 Z";
  return <>
    <Thread to={8.2} />
    <Loop y={10.4} />
    <path d={tails} fill={RED.base} stroke={OUT} strokeWidth={LINE} strokeLinejoin="round" />
    <path d="M17.6 20.6 L13.4 31.6 M22.4 20.6 L26.6 31.6" stroke={RED.shade} strokeWidth="1" strokeLinecap="round" />
    <path d={left} fill={RED.base} stroke={OUT} strokeWidth={LINE} strokeLinejoin="round" />
    <path d={right} fill={RED.base} stroke={OUT} strokeWidth={LINE} strokeLinejoin="round" />
    {/* Нугалаас ба гялбаа */}
    <path d="M18 17.4 C14.6 15.2 10.8 14.6 8.4 15.6 M18 18.6 C15 19.4 12 20.6 9.6 20.8" fill="none" stroke={RED.shade} strokeWidth="1" strokeLinecap="round" />
    <path d="M22 17.4 C25.4 15.2 29.2 14.6 31.6 15.6 M22 18.6 C25 19.4 28 20.6 30.4 20.8" fill="none" stroke={RED.shade} strokeWidth="1" strokeLinecap="round" />
    <path d="M8 12.8 C9.4 11.2 11.6 11.4 13.4 12.6" fill="none" stroke={WHITE} strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
    <ellipse cx="20" cy="17.6" rx="3.4" ry="3.8" fill={RED.base} stroke={OUT} strokeWidth={LINE} />
    <path d="M18.8 15.6 C18.4 16.8 18.4 18.4 18.8 19.6" fill="none" stroke={RED.shade} strokeWidth="0.9" strokeLinecap="round" />
  </>;
}

/** Хэлхээ: ногоон навчит цагираг, улаан жимс, улаан зангиа, голдоо алтан хонх */
function Wreath() {
  const cx = 20;
  const cy = 24.4;
  const ring = 9.6;
  const leaves = Array.from({ length: 14 }, (_, i) => {
    const angle = (i * 2 * Math.PI) / 14;
    return { x: (cx + Math.cos(angle) * ring).toFixed(2), y: (cy + Math.sin(angle) * ring).toFixed(2), light: i % 2 === 0 };
  });
  const berries: [x: number, y: number][] = [[11.2, 29], [16, 34], [24.6, 33.8], [29, 28.8], [29.8, 20], [10.4, 20.4]];
  return <>
    <Thread to={4.6} />
    <Loop y={6.8} />
    {leaves.map((leaf, i) => <circle key={`o${i}`} cx={leaf.x} cy={leaf.y} r={4.3 + LINE / 2} fill={OUT} />)}
    {leaves.map((leaf, i) => <circle key={i} cx={leaf.x} cy={leaf.y} r="4.3" fill={leaf.light ? GREEN.light : GREEN.base} />)}
    {berries.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.3" fill={RED.base} stroke={OUT} strokeWidth="0.7" />)}
    {/* Голын хонх */}
    <line x1="20" y1="16" x2="20" y2="19.6" stroke={OUT} strokeWidth="0.8" />
    <path d="M20 19.6 C17.6 19.6 17 21.8 17 23.6 L16.2 25.8 L23.8 25.8 L23 23.6 C23 21.8 22.4 19.6 20 19.6 Z" fill={YELLOW.base} stroke={OUT} strokeWidth="0.9" strokeLinejoin="round" />
    <circle cx="20" cy="26.6" r="1" fill={YELLOW.shade} stroke={OUT} strokeWidth="0.6" />
    {/* Улаан зангиа */}
    <path d="M18.8 15 L15.6 19.4 L17.6 19 Z M21.2 15 L24.4 19.4 L22.4 19 Z" fill={RED.base} stroke={OUT} strokeWidth="0.9" strokeLinejoin="round" />
    <ellipse cx="16.4" cy="13.4" rx="3.8" ry="2.5" transform="rotate(-18 16.4 13.4)" fill={RED.base} stroke={OUT} strokeWidth="1" />
    <ellipse cx="23.6" cy="13.4" rx="3.8" ry="2.5" transform="rotate(18 23.6 13.4)" fill={RED.base} stroke={OUT} strokeWidth="1" />
    <circle cx="20" cy="14.2" r="1.8" fill={RED.shade} stroke={OUT} strokeWidth="1" />
  </>;
}

/** Хоёр давхар бялуу: доод давхар улаан (гацуур хээтэй), дээд давхар ногоон (цагаан цэгтэй), дээрээ интоор, шар тавагтай */
function Cake() {
  const dots: [x: number, y: number][] = [[14.8, 20.6], [18.2, 22.6], [21.8, 20.6], [25.2, 22.6], [16.4, 23.8], [23.6, 24]];
  return <>
    <Thread to={6.4} />
    <Loop y={8.6} />
    <ellipse cx="20" cy="34.2" rx="14.6" ry="3.4" fill={YELLOW.base} stroke={OUT} strokeWidth={LINE} />
    <rect x="7.4" y="24" width="25.2" height="9.6" rx="4" fill={RED.base} stroke={OUT} strokeWidth={LINE} />
    {[12.8, 20, 27.2].map((x) => (
      <path key={x} d={`M${x} 26.4 L${x - 1.8} 30.4 L${x + 1.8} 30.4 Z`} fill={GREEN.base} stroke={OUT} strokeWidth="0.7" strokeLinejoin="round" />
    ))}
    <rect x="11" y="17" width="18" height="8" rx="3.6" fill={GREEN.base} stroke={OUT} strokeWidth={LINE} />
    {dots.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="0.6" fill={WHITE} />)}
    <circle cx="17.8" cy="15.6" r="2" fill={RED.base} stroke={OUT} strokeWidth="0.9" />
    <circle cx="22.2" cy="15.6" r="2" fill={RED.base} stroke={OUT} strokeWidth="0.9" />
    <circle cx="20" cy="13.6" r="2" fill={RED.base} stroke={OUT} strokeWidth="0.9" />
    <circle cx="19.4" cy="13" r="0.6" fill={WHITE} />
  </>;
}

/** Тарган жигнэмэг хүн: том дугуй толгой, бөндгөр гэдэс, богино бүдүүн гар хөл (хэлбэрүүд нийлж нэг хүрээтэй),
 *  цагаан чимэглэл, инээсэн царай, ногоон зангиа, улаан товч */
function Gingerbread() {
  const parts = (fill: string, outline: boolean) => {
    const stroke = outline ? { stroke: OUT, strokeWidth: LINE * 1.6 } : {};
    return <>
      <rect x="4.8" y="18.4" width="9.6" height="6.8" rx="3.4" transform="rotate(-14 9.6 21.8)" fill={fill} {...stroke} />
      <rect x="25.6" y="18.4" width="9.6" height="6.8" rx="3.4" transform="rotate(14 30.4 21.8)" fill={fill} {...stroke} />
      <rect x="11.2" y="28.4" width="7.8" height="9.2" rx="3.9" transform="rotate(12 15.1 33)" fill={fill} {...stroke} />
      <rect x="21" y="28.4" width="7.8" height="9.2" rx="3.9" transform="rotate(-12 24.9 33)" fill={fill} {...stroke} />
      <ellipse cx="20" cy="25.4" rx="9.8" ry="8.8" fill={fill} {...stroke} />
      <circle cx="20" cy="12.6" r="7" fill={fill} {...stroke} />
    </>;
  };
  const icing = "M6.4 19.6 L7.6 21.6 L6.6 23.6 M33.6 19.6 L32.4 21.6 L33.4 23.6 M12.6 35.6 L14.6 36.4 L16.4 35.4 M27.4 35.6 L25.4 36.4 L23.6 35.4";
  return <>
    <Thread to={1.2} />
    <Loop y={3.4} />
    {parts(OUT, true)}
    {parts(BROWN.base, false)}
    <ellipse cx="16.4" cy="22.4" rx="2.6" ry="1.6" transform="rotate(-30 16.4 22.4)" fill={WHITE} opacity="0.25" />
    <path d={icing} fill="none" stroke={WHITE} strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16.4 12.2 Q17.4 11 18.4 12.2 M21.6 12.2 Q22.6 11 23.6 12.2" fill="none" stroke={OUT} strokeWidth="0.8" strokeLinecap="round" />
    <path d="M18.2 14 Q20 17 21.8 14 Z" fill="#8e2424" stroke={OUT} strokeWidth="0.6" strokeLinejoin="round" />
    <ellipse cx="15.2" cy="14.8" rx="1.4" ry="0.9" fill={BLUSH} />
    <ellipse cx="24.8" cy="14.8" rx="1.4" ry="0.9" fill={BLUSH} />
    <path d="M20 20 L16.6 18.3 L16.6 21.7 Z M20 20 L23.4 18.3 L23.4 21.7 Z" fill={GREEN.base} stroke={OUT} strokeWidth="0.8" strokeLinejoin="round" />
    <circle cx="20" cy="20" r="1" fill={GREEN.light} stroke={OUT} strokeWidth="0.7" />
    <circle cx="20" cy="24.4" r="1.3" fill={RED.base} stroke={OUT} strokeWidth="0.6" />
    <circle cx="20" cy="28.4" r="1.3" fill={RED.base} stroke={OUT} strokeWidth="0.6" />
  </>;
}

/** 20,000₮-ийн дэвсгэрт: жинхэнэ зураг (public/deco-tree/20k.jpg) — хар хүрээтэй, бөөрөнхий булантай.
 *  Хуудсанд олон дэвсгэрт зэрэг гарах тул clipPath бүр өөрийн id-тай (useId). */
function Money() {
  const clipId = useId();
  return <>
    <Thread to={6.8} />
    <Loop y={9} />
    <g transform="rotate(-8 20 22)">
      <clipPath id={clipId}>
        <rect x="2.4" y="13.4" width="35.2" height="17.2" rx="3.6" />
      </clipPath>
      {/* Скан зургийн бараан ирмэгийг clipPath-аар тайрахын тулд бага зэрэг томоор байрлуулна */}
      <image href="/deco-tree/20k.jpg" x="1.6" y="12.6" width="36.8" height="18.8" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clipId})`} />
      <rect x="2.4" y="13.4" width="35.2" height="17.2" rx="3.6" fill="none" stroke={OUT} strokeWidth={LINE} />
    </g>
  </>;
}

const ICONS: Record<OrnamentKind, () => ReactNode> = {
  candy: Candy,
  snowman: Snowman,
  stocking: Stocking,
  bauble: Bauble,
  wreath: Wreath,
  cake: Cake,
  gingerbread: Gingerbread,
  bow: Bow,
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
