"use client";

import { useEffect, useRef } from "react";
import styles from "./show.module.css";

// MCSTechNight Show-ийн тайзны элементүүд: сар, хөшиг, тоноглол, гэрэлтэй гарчиг

export function LitTitle({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  return <span className={styles.lit} data-size={size}>
    <strong className={styles.litMain}>MCSTechNight <em>Show</em></strong>
    {size === "sm"
      ? <span className={styles.litBadge} aria-label="Season 5">S5</span>
      : <span className={styles.litSub}>Season 5 · by TechPack</span>}
  </span>;
}

export function OnAir({ live }: { live: boolean }) {
  return <span className={styles.onAir} data-live={live || undefined} title={live ? "24 цагаас бага үлдлээ" : undefined}>ON AIR</span>;
}

export function Applause({ label = "APPLAUSE" }: { label?: string }) {
  return <div className={styles.applause} role="status">{label}</div>;
}

const MOON_W = 1044, MOON_H = 948;
let moonArt: Promise<HTMLCanvasElement> | null = null;

// Preserve the original moon and lettering. Add pixel accents outside the artwork.
// Drawn once per page load; every curtain after that copies the finished canvas.
function loadMoonArt() {
  moonArt ??= new Promise((resolve, reject) => {
    const poster = new Image();
    poster.onerror = () => { moonArt = null; reject(new Error("moon")); };
    poster.onload = () => {
      const art = document.createElement("canvas");
      art.width = MOON_W; art.height = MOON_H;
      const ctx = art.getContext("2d");
      if (!ctx) { moonArt = null; reject(new Error("moon")); return; }
      const { width, height } = art;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(poster, 0, 0, width, height);
      const frame = ctx.getImageData(0, 0, width, height);
      const pixels = frame.data;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const dx = x - 521, dy = y - 472;
          if (dx * dx + dy * dy <= 369 * 369) continue;
          const i = (y * width + x) * 4;
          // Remove the navy backdrop while retaining the violet orbit tips.
          pixels[i + 3] = (pixels[i + 2] - 80) * 2.6;
        }
      }
      ctx.putImageData(frame, 0, 0);
      // Stepped four-point glints in the stage palette.
      for (const [x, y, unit] of [[144, 235, 9], [203, 173, 4], [872, 204, 6], [930, 624, 8], [873, 748, 4], [232, 798, 6]]) {
        ctx.fillStyle = "#ffcd70";
        ctx.fillRect(x - unit / 2, y - 4 * unit, unit, 8 * unit);
        ctx.fillRect(x - unit, y - 2 * unit, 2 * unit, 4 * unit);
        ctx.fillRect(x - 3 * unit, y - unit / 2, 6 * unit, unit);
        ctx.fillStyle = "#fff5d8";
        ctx.fillRect(x - unit, y - unit, 2 * unit, 2 * unit);
      }
      ctx.fillStyle = "#cec5ff";
      for (const [x, y, size] of [[177, 266, 8], [812, 153, 10], [946, 564, 7], [280, 828, 9]]) {
        ctx.fillRect(x, y, size, size);
      }
      resolve(art);
    };
    poster.src = "/city/season-five.jpg";
  });
  return moonArt;
}

/**
 * The show's moon on the curtain. First load: fades in and out once (onDone). Page changes
 * (hold): one moon fades in if the next page takes longer than a moment, and stays
 * until the curtain opens.
 */
function PixelMoon({ onDone, hold }: { onDone?: () => void; hold?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    loadMoonArt().then((art) => {
      const canvas = ref.current;
      if (!live || !canvas) return;
      canvas.getContext("2d")?.drawImage(art, 0, 0);
      canvas.dataset.ready = "true";
    }).catch(() => {});
    return () => { live = false; };
  }, []);
  return <canvas ref={ref} width={MOON_W} height={MOON_H} className={styles.introMoon}
    data-hold={hold || undefined} onAnimationEnd={onDone} />;
}

export type CurtainPhase = "close" | "wait" | "open";

// Route солих хөшиг: close (хаагдана) → wait (шинэ хуудас render болтол хаалттай, удвал сар гарна)
// → open (нээгдэнэ). Үе шатыг CityShell удирдана. Хөдөлгөөн багасгах горимд энгийн fade.
export function Curtain({ phase, onIntroEnd }: { phase: CurtainPhase; onIntroEnd?: () => void }) {
  return <div className={styles.curtain} data-phase={phase} data-fade aria-hidden="true">
    <i /><i />
    <span className={styles.moonWrap}><PixelMoon onDone={onIntroEnd} hold={!onIntroEnd} /></span>
  </div>;
}

export function Sweep() {
  return <div className={styles.sweep} aria-hidden="true" />;
}

// Нүүр: хотын арын дэвсгэр дээр модон торон хажуу самбар, муруй модон тайзны ирмэг, прожектор
export function StageFrame({ hasTabs }: { hasTabs: boolean }) {
  return <div className={styles.frame} data-has-tabs={hasTabs || undefined} aria-hidden="true">
    <i className={styles.spotL} /><i className={styles.spotR} />
    <i className={styles.gridL} /><i className={styles.gridR} />
    <i className={styles.stageEdge} />
  </div>;
}

export function Props() {
  return <div className={styles.props} aria-hidden="true">
    {/* Клаппер */}
    <svg className={styles.propClap} viewBox="0 0 80 72">
      <rect x="6" y="28" width="68" height="40" rx="3" fill="#1b2440" />
      <rect x="6" y="28" width="68" height="10" fill="#fff1d6" />
      <path d="M14 28l8 10h9l-8-10zM32 28l8 10h9l-8-10zM50 28l8 10h9l-8-10z" fill="#1b2440" />
      <g transform="rotate(-16 6 26)">
        <rect x="6" y="15" width="68" height="10" fill="#fff1d6" />
        <path d="M16 15l8 10h9l-8-10zM34 15l8 10h9l-8-10zM52 15l8 10h9l-8-10z" fill="#1b2440" />
      </g>
      <rect x="12" y="45" width="34" height="3" fill="#fff1d6" opacity=".7" />
      <rect x="12" y="53" width="24" height="3" fill="#fff1d6" opacity=".7" />
      <rect x="52" y="45" width="16" height="16" rx="2" fill="none" stroke="#e8b54a" strokeWidth="2" />
      <text x="60" y="58" textAnchor="middle" fontSize="11" fontWeight="800" fill="#e8b54a">5</text>
    </svg>
    {/* Попкорн */}
    <svg className={styles.propPop} viewBox="0 0 64 80">
      {[[14, 22, 8], [24, 16, 9], [36, 14, 9], [48, 20, 8], [20, 30, 7], [32, 26, 8], [44, 30, 7]].map(([cx, cy, r], i) =>
        <circle key={i} cx={cx} cy={cy} r={r} fill={i % 3 === 0 ? "#e8b54a" : "#fff1d6"} />)}
      <path d="M8 32h48l-6 46H14z" fill="#fff1d6" />
      <path d="M14 32h8l-2 46h-6zM30 32h8l-1 46h-6zM46 32h8l-4 46h-6z" fill="#c8323c" />
      <rect x="6" y="30" width="52" height="5" rx="2" fill="#fff1d6" />
    </svg>
    {/* Одтой цом */}
    <svg className={styles.propTrophy} viewBox="0 0 64 84">
      <path d="M32 2l5 10 11 1.6-8 7.8 2 11-10-5.3-10 5.3 2-11-8-7.8 11-1.6z" fill="#e8b54a" />
      <path d="M16 36h32v6c0 11-7 18-16 18s-16-7-16-18z" fill="#e8b54a" />
      <path d="M16 40H8c0 8 4 12 9 12M48 40h8c0 8-4 12-9 12" fill="none" stroke="#e8b54a" strokeWidth="3" />
      <rect x="28" y="59" width="8" height="9" fill="#c9773a" />
      <rect x="18" y="68" width="28" height="12" rx="2" fill="#a5582a" />
      <rect x="22" y="72" width="20" height="3" fill="#e8b54a" />
    </svg>
    {/* Микрофон */}
    <svg className={styles.propMic} viewBox="0 0 48 90">
      <rect x="10" y="4" width="28" height="36" rx="14" fill="#d9d3c3" />
      {[12, 19, 26, 33].map((y) => <rect key={y} x="12" y={y} width="24" height="2" fill="#3b4a6b" />)}
      <rect x="8" y="38" width="32" height="6" rx="3" fill="#e8b54a" />
      <rect x="20" y="44" width="8" height="40" rx="3" fill="#1b2440" />
      <rect x="14" y="82" width="20" height="6" rx="3" fill="#1b2440" />
    </svg>
  </div>;
}
