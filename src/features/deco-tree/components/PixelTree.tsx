"use client";

import { useEffect, useRef } from "react";
import styles from "../pixel-tree.module.css";

// Нүүр хуудасны (хотын) гацуурын 2D хувилбар — ижил хэмжээ, өнгө (cityEngine.ts):
// 8 талт 4 пирамид, оройд нь цас, анивчдаг өнгийн гэрлүүд, оройд нь таван хошуут алтан од.
// Модны ард сарны гэрэл шиг туяа нь CSS-д (.treeHalo): screen blend нь бараан дэвсгэрийг гэрэлтүүлдэг.
// Canvas-д вектор path-аар (antialias-тай) дэлгэцийн нягтралаар зурна. Координат нь 100×120 нэгж.
// Тал (facet) бүр spin-ээр эргэнэ, гэрэл хөдлөхгүй — тиймээс эргэх нь харагдана.
const W = 100;
const H = 120;
const TAU = Math.PI * 2;
const SIDES = 8;

/** Хотын нэгжээс canvas нэгж рүү */
const SCALE_X = 15;
const SCALE_Y = 13.2;
/** Модны суурь — дээр нь одны туяа багтах зай үлдээнэ */
const GROUND = 119;
/** Камер бага зэрэг дээрээс харна: пирамидын суурь эллипс дээр байрлана */
const ELLIPSE = 0.18;
const toY = (height: number) => GROUND - height * SCALE_Y;

/** cityEngine.ts-ийн давхаргууд [радиус, өндөр, суурь] — доороос дээш, дээд нь урд талд */
const TIERS = ([[2.9, 3.0, 1.1], [2.3, 2.7, 2.8], [1.7, 2.3, 4.3], [1.05, 1.9, 5.7]] as const).map(([r, h, base]) => {
  const apexY = toY(base + h);
  const baseY = toY(base);
  const slope = Math.hypot(r, h);
  return { apexY, baseY, height: baseY - apexY, radius: r * SCALE_X, rim: r * SCALE_X * ELLIPSE, up: r / slope, out: h / slope };
});
type Tier = (typeof TIERS)[number];
/** Давхарга бүрийн гэрлийн тоо (cityEngine-тэй ижил) */
const BULB_COUNTS = [12, 10, 8, 6];

/** y өндөр дэх модны хагас өргөн — чимэглэлийн байрлалд */
export function treeHalfWidth(y: number) {
  let widest = 0;
  for (const tier of TIERS) {
    if (y >= tier.apexY && y <= tier.baseY) widest = Math.max(widest, (tier.radius * (y - tier.apexY)) / tier.height);
  }
  return widest;
}

/** Тогтмол санамсаргүй тоо [0, 1) */
function hash(a: number, b: number) {
  let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

type RGB = [number, number, number];
const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const css = ([r, g, b]: RGB, alpha = 1) => `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${alpha})`;
const shadeOf = ([r, g, b]: RGB, k: number): RGB => [r * k, g * k, b * k];

/**
 * Гэрлийн шатлалын өнгөнүүд — сүүдэр нь хүйтэн (цэнхэр), гэрэл нь дулаан (шар) руу хазайна
 * (hue shifting). Гэрлийн хэмжээгээр хооронд нь гөлгөр холино.
 */
const PINE = ["#0f3a3a", "#134638", "#18533d", "#1f6342", "#287347", "#36834a", "#4a934d", "#62a352"].map(rgb);
const SNOW = ["#9fb3cc", "#bccbdd", "#d8e2ee", "#eef3f9", "#ffffff"].map(rgb);
function ramp(colors: RGB[], position: number): RGB {
  const at = Math.max(0, Math.min(1, position)) * (colors.length - 1);
  const low = Math.floor(at);
  const high = Math.min(colors.length - 1, low + 1);
  return [0, 1, 2].map((i) => colors[low][i] + (colors[high][i] - colors[low][i]) * (at - low)) as RGB;
}

const C = {
  edge: "#0b2624",
  gold: rgb("#ffd34d"),
  goldEdge: "#a8781c",
  glow: rgb("#fff1d6"),
  trunk: rgb("#4a3626"),
};
const BULBS = ["#ffd34d", "#c8323c", "#ffe2a8", "#8fd0ff", "#a6e39a"].map(rgb);
/** Гэрэл дээрээс, бага зэрэг зүүн урдаас (y дээш, z камер руу) */
type Vec = [number, number, number];
const LIGHT: Vec = (() => {
  const v: Vec = [-0.35, 0.8, 0.5];
  const length = Math.hypot(...v);
  return [v[0] / length, v[1] / length, v[2] / length];
})();
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** 0 (сүүдэр) … 1 (гэрэл) */
const lightOf = (normal: Vec) => Math.max(0, dot(normal, LIGHT));

type Point = [number, number];
/** Пирамидын ирмэг дээрх цэг: харагдах өнцөг view, t (0 орой → 1 суурь) */
function corner(tier: Tier, view: number, t: number): Point {
  return [50 + Math.sin(view) * tier.radius * t, tier.apexY + t * tier.height + Math.cos(view) * tier.rim * t];
}

function polygon(ctx: CanvasRenderingContext2D, points: Point[]) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}

/** Камер руу харсан талууд (зүүнээс баруун тийш дараалалтай) */
function visibleFacets(tier: Tier, spin: number) {
  const facets = Array.from({ length: SIDES }, (_, k) => {
    const from = (k / SIDES) * TAU + spin;
    const to = ((k + 1) / SIDES) * TAU + spin;
    const facing = (from + to) / 2;
    const normal: Vec = [Math.sin(facing) * tier.out, tier.up, Math.cos(facing) * tier.out];
    // Камер бага зэрэг дээрээс харж байгаа тул дээш харсан тал арай илүү харагдана
    const towardCamera = normal[2] + normal[1] * ELLIPSE;
    return { k, from, to, light: lightOf(normal), visible: towardCamera > 0, order: Math.sin(facing) };
  });
  return facets.filter((facet) => facet.visible).sort((p, q) => p.order - q.order);
}

/** Давхаргын гадна хүрээ: орой → харагдах доод булангууд */
function silhouette(tier: Tier, spin: number): Point[] {
  const facets = visibleFacets(tier, spin);
  const left = facets[0];
  const rim = facets.map((facet) => corner(tier, facet.to, 1));
  return [[50, tier.apexY], corner(tier, left.from, 1), ...rim];
}

function drawTier(ctx: CanvasRenderingContext2D, tier: Tier, l: number, spin: number) {
  for (const facet of visibleFacets(tier, spin)) {
    // Оройн цас (cityEngine: 0.42), доод ирмэг нь тал бүрт бага зэрэг өөр — гадаргуутай эргэнэ
    const snowLine = 0.42 + 0.07 * hash(facet.k, l);
    const apex: Point = [50, tier.apexY];
    const snowFrom = corner(tier, facet.from, snowLine);
    const snowTo = corner(tier, facet.to, snowLine);
    polygon(ctx, [snowFrom, snowTo, corner(tier, facet.to, 1), corner(tier, facet.from, 1)]);
    ctx.fillStyle = ctx.strokeStyle = css(ramp(PINE, facet.light));
    ctx.fill();
    // Хөрш талуудын хооронд нимгэн зай гарахгүйн тулд ижил өнгөөр нимгэн хүрээлнэ
    ctx.lineWidth = 0.15;
    ctx.stroke();
    polygon(ctx, [apex, snowFrom, snowTo]);
    ctx.fillStyle = ctx.strokeStyle = css(ramp(SNOW, 0.35 + 0.65 * facet.light));
    ctx.fill();
    ctx.stroke();
  }
}

/** Гадаргуу дээрх (surface) өнцөг, t-д байрлах цэг — 8 талт хавтгай дээр */
function onSurface(tier: Tier, surface: number, t: number, spin: number) {
  const step = TAU / SIDES;
  const k = Math.floor((((surface % TAU) + TAU) % TAU) / step);
  const fraction = (((surface % TAU) + TAU) % TAU) / step - k;
  const from = corner(tier, k * step + spin, t);
  const to = corner(tier, (k + 1) * step + spin, t);
  return { k, point: [from[0] + (to[0] - from[0]) * fraction, from[1] + (to[1] - from[1]) * fraction] as Point };
}

/** time (секунд) — гэрэл бүр өөрийн хурд, фазаар зөөлөн анивчина */
function drawBulbs(ctx: CanvasRenderingContext2D, tier: Tier, l: number, spin: number, time: number) {
  const visible = new Set(visibleFacets(tier, spin).map((facet) => facet.k));
  const count = BULB_COUNTS[l];
  for (let k = 0; k < count; k++) {
    const surface = (k / count) * TAU + l * 0.4;
    if (Math.cos(surface + spin) < 0.15) continue;
    const { k: facet, point: [x, y] } = onSurface(tier, surface, 1 - (0.12 + (k % 2) * 0.16), spin);
    if (!visible.has(facet)) continue;
    const color = BULBS[(l * 12 + k) % BULBS.length];
    const twinkle = 0.5 + 0.5 * Math.sin(time * (1.2 + 1.8 * hash(l, k)) + hash(k, l + 9) * TAU);
    const reach = 1.8 + 1.6 * twinkle;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, reach);
    glow.addColorStop(0, css(color, 0.2 + 0.5 * twinkle));
    glow.addColorStop(1, css(color, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(x - reach, y - reach, reach * 2, reach * 2);
    ctx.beginPath();
    ctx.arc(x, y, 0.8, 0, TAU);
    ctx.fillStyle = css(shadeOf(color, 0.55 + 0.45 * twinkle));
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 0.25, y - 0.25, 0.3, 0, TAU);
    ctx.fillStyle = css(C.glow, 0.9);
    ctx.fill();
  }
}

/** Дээд давхаргын доод ирмэгээс доод давхарга дээр тусах сүүдэр */
function drawShadow(ctx: CanvasRenderingContext2D, lower: Tier, upper: Tier, spin: number) {
  ctx.save();
  polygon(ctx, silhouette(lower, spin));
  ctx.clip();
  polygon(ctx, silhouette(upper, spin).map(([x, y]) => [x, y + 2.6] as Point));
  ctx.fillStyle = "rgba(6, 30, 34, 0.35)";
  ctx.fill();
  ctx.restore();
}

/**
 * Таван хошуут 3D од: 10 ирмэгийн цэг + урд, ард товгор орой. spin-ээр эргүүлээд камер руу харсан
 * талуудыг (ард нь эхэлж) гэрэлтүүлэгтэй нь зурна.
 */
function drawStar(ctx: CanvasRenderingContext2D, spin: number) {
  const apexY = TIERS[TIERS.length - 1].apexY;
  // Од модны үзүүр дээр суулгасан мэт: доод хошуунууд нь үзүүрийн хоёр талд унжина
  const cy = apexY - 3.4;
  const outer = 10.5;
  const inner = 4.4;
  const depth = 3.4;
  const turn = ([x, y, z]: Vec): Vec => [x * Math.cos(spin) + z * Math.sin(spin), y, z * Math.cos(spin) - x * Math.sin(spin)];

  // Модны үзүүрт углах алтан ишний хоолой, доор нь цасан дээр тусах жижиг сүүдэр
  const sleeveTop = cy + inner * 0.5;
  const sleeveBottom = apexY + 4.5;
  ctx.beginPath();
  ctx.ellipse(50, sleeveBottom + 0.4, 3.2, 0.9, 0, 0, TAU);
  ctx.fillStyle = "rgba(30, 40, 70, 0.3)";
  ctx.fill();
  polygon(ctx, [[48.6, sleeveTop], [50, sleeveTop], [50, sleeveBottom], [48.1, sleeveBottom]]);
  ctx.fillStyle = css(shadeOf(C.gold, 1.05));
  ctx.fill();
  polygon(ctx, [[50, sleeveTop], [51.4, sleeveTop], [51.9, sleeveBottom], [50, sleeveBottom]]);
  ctx.fillStyle = css(shadeOf(C.gold, 0.7));
  ctx.fill();
  polygon(ctx, [[48.6, sleeveTop], [51.4, sleeveTop], [51.9, sleeveBottom], [48.1, sleeveBottom]]);
  ctx.strokeStyle = C.goldEdge;
  ctx.lineWidth = 0.35;
  ctx.stroke();
  // Цэгүүд дэлгэцийн координатаар (y доошоо, z камер руу)
  const rim = Array.from({ length: 10 }, (_, k): Vec => {
    const angle = -Math.PI / 2 + (k * Math.PI) / 5;
    const radius = k % 2 ? inner : outer;
    return turn([Math.cos(angle) * radius, Math.sin(angle) * radius, 0]);
  });
  const facets: { points: Point[]; z: number; light: number }[] = [];
  for (const apex of [turn([0, 0, depth]), turn([0, 0, -depth])]) {
    rim.forEach((a, k) => {
      const b = rim[(k + 1) % rim.length];
      const centre: Vec = [(a[0] + b[0] + apex[0]) / 3, (a[1] + b[1] + apex[1]) / 3, (a[2] + b[2] + apex[2]) / 3];
      const u: Vec = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const v: Vec = [apex[0] - a[0], apex[1] - a[1], apex[2] - a[2]];
      let normal: Vec = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      // Нормаль одны төвөөс гадагш харах ёстой
      if (dot(normal, centre) < 0) normal = [-normal[0], -normal[1], -normal[2]];
      if (normal[2] <= 0) return;
      const length = Math.hypot(...normal);
      facets.push({
        points: [a, b, apex].map(([x, y]) => [50 + x, cy + y] as Point),
        z: centre[2],
        // Гэрэл y дээш координатаар тул нормалийн y-г эргүүлнэ
        light: lightOf([normal[0] / length, -normal[1] / length, normal[2] / length]),
      });
    });
  }
  ctx.lineJoin = "round";
  for (const facet of facets.sort((p, q) => p.z - q.z)) {
    polygon(ctx, facet.points);
    ctx.fillStyle = css(shadeOf(C.gold, 0.6 + 0.5 * facet.light));
    ctx.fill();
    ctx.strokeStyle = C.goldEdge;
    ctx.lineWidth = 0.35;
    ctx.stroke();
  }
}

function draw(ctx: CanvasRenderingContext2D, spin: number, time: number) {
  // Газарт тусах зөөлөн сүүдэр
  const trunkBottom = GROUND - 5;
  ctx.beginPath();
  ctx.ellipse(50, trunkBottom, 30, 3.2, 0, 0, TAU);
  ctx.fillStyle = "rgba(4, 10, 28, 0.35)";
  ctx.fill();

  // Их бие
  const trunkTop = toY(1.32);
  ctx.fillStyle = css(shadeOf(C.trunk, 1.2));
  ctx.fillRect(44, trunkTop, 4, trunkBottom - trunkTop);
  ctx.fillStyle = css(C.trunk);
  ctx.fillRect(48, trunkTop, 4, trunkBottom - trunkTop);
  ctx.fillStyle = css(shadeOf(C.trunk, 0.75));
  ctx.fillRect(52, trunkTop, 4, trunkBottom - trunkTop);

  // Давхаргууд доороос дээш: дээд давхарга урд талд тул сүүлд зурна
  TIERS.forEach((tier, l) => {
    drawTier(ctx, tier, l, spin);
    if (TIERS[l + 1]) drawShadow(ctx, tier, TIERS[l + 1], spin);
    polygon(ctx, silhouette(tier, spin));
    ctx.strokeStyle = C.edge;
    ctx.lineWidth = 0.6;
    ctx.lineJoin = "round";
    ctx.stroke();
    drawBulbs(ctx, tier, l, spin, time);
  });

  drawStar(ctx, spin);
}

/** spin: модны эргэлт (радиан) */
export default function PixelTree({ spin = 0 }: { spin?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const spinRef = useRef(spin);

  // Canvas-ийн нягтралыг дэлгэцийн хэмжээ × devicePixelRatio-д тааруулаад дахин зурна
  const render = () => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const cssWidth = Math.min(element.clientWidth, (element.clientHeight * W) / H) || W;
    const width = Math.round(cssWidth * (window.devicePixelRatio || 1));
    if (element.width !== width) {
      element.width = width;
      element.height = Math.round((width * H) / W);
    }
    ctx.setTransform(width / W, 0, 0, width / W, 0, 0);
    ctx.clearRect(0, 0, W, H);
    draw(ctx, spinRef.current, performance.now() / 1000);
  };

  useEffect(() => {
    spinRef.current = spin;
    render();
  });

  // Гэрлүүд анивчихын тулд кадр бүрт зурна (таб нуугдахад rAF өөрөө зогсоно).
  // Хөдөлгөөн багасгах тохиргоотой бол зөвхөн spin өөрчлөгдөхөд зурна.
  useEffect(() => {
    if (!canvas.current) return;
    const observer = new ResizeObserver(() => render());
    observer.observe(canvas.current);
    let frame = 0;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const tick = () => {
        render();
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return <>
    <i className={styles.treeHalo} aria-hidden="true" />
    <canvas ref={canvas} className={styles.treeArt} width={W} height={H} aria-hidden="true" />
  </>;
}
