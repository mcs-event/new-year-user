"use client";

import { useEffect, useState, type CSSProperties } from "react";
import PixelTree, { treeHalfWidth } from "./PixelTree";
import { ornamentStyle, SLOTS } from "../ornaments";
import OrnamentIcon from "./OrnamentIcon";
import type { Ornament } from "../types";
import styles from "../deco-tree.module.css";

/** "Овог Нэр" → "Нэр" (backend-ийн splitName-тэй ижил: эхний үг овог). Нэг үгтэй бол хэвээр. */
function firstNameOf(fullName: string) {
  const [first, ...rest] = fullName.trim().split(/\s+/);
  return rest.length ? rest.join(" ") : first;
}

/** Хуудас солих эргэлтийн хугацаа */
const TURN_MS = 1100;

/**
 * SLOTS-ийг модны гадаргуу дээрх цилиндр координат болгоно: өндөр (y %), радиус, өнцөг.
 * Радиус модны өргөнөөс арай том — чимэглэл мөчрийн үзүүрт өлгөөтэй, хажуугийнх нь
 * тайван үед ч бүрэн харагдана. viewBox-ийн өндөр 120 = 100%.
 */
const placements = SLOTS.map(([x, y]) => {
  const radius = Math.max(treeHalfWidth(y * 1.2) * 1.15, Math.abs(x - 50) / 0.85, 1);
  return { y, radius, angle: Math.asin((x - 50) / radius) };
});

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

type Turn = { to: number; dir: 1 | -1 };

/**
 * Гацуур + чимэглэлүүд. onOpen өгвөл чимэглэл дээр дарж захидал нээнэ.
 * Хуудас бүр модны нэг тал: хуудас солиход мод эргэж, урд талын чимэглэлүүд ард орж,
 * ар талынх нь урагш гарч ирнэ.
 */
export default function TreeScene({
  ornaments,
  highlightId,
  onOpen,
}: {
  ornaments: Ornament[];
  highlightId?: string | null;
  onOpen?: (ornament: Ornament) => void;
}) {
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(ornaments.length / SLOTS.length));
  const currentPage = Math.min(page, pageCount - 1);
  const pageOf = (index: number) => ornaments.slice(index * SLOTS.length, (index + 1) * SLOTS.length);
  const [turn, setTurn] = useState<Turn | null>(null);
  /** Эргэлтийн өнцөг (радиан): 0 → ±π */
  const [spin, setSpin] = useState(0);

  useEffect(() => {
    if (!turn) return;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / TURN_MS);
      if (t < 1) {
        setSpin(turn.dir * Math.PI * easeInOut(t));
        frame = requestAnimationFrame(step);
      } else {
        setPage(turn.to);
        setSpin(0);
        setTurn(null);
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [turn]);

  function turnTo(to: number) {
    if (turn) return;
    // Хөдөлгөөн багасгах тохиргоотой бол эргэлтгүйгээр шууд солино
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setPage(to); return; }
    setTurn({ to, dir: to > currentPage ? 1 : -1 });
  }

  // Одоогийн тал (0 өнцөгт), эргэж байх үед дараагийн тал (модны нөгөө талд, ∓π)
  const sides = [{ base: 0, items: pageOf(currentPage) }];
  if (turn) sides.push({ base: -turn.dir * Math.PI, items: pageOf(turn.to) });

  return (
    <>
      <div className={styles.tree}>
        <PixelTree spin={spin} />
        {sides.flatMap(({ base, items }) => items.map((ornament, index) => {
          const { y, radius, angle } = placements[index];
          const turned = angle + base + spin;
          const depth = Math.cos(turned);
          // Модны ард орсон чимэглэл харагдахгүй; ирмэг рүү ойртох тусам бүдгэрч, жижгэрнэ
          if (depth <= 0) return null;
          const x = 50 + Math.sin(turned) * radius;
          const { color } = ornamentStyle(ornament.kind);
          const author = ornament.authorName ?? "Нууц";
          const label = ornament.authorName ? firstNameOf(ornament.authorName) : "Нууц";
          return (
            <button
              key={ornament.id}
              type="button"
              className={styles.ornament}
              data-mine={ornament.id === highlightId || undefined}
              style={{
                left: `${x}%`,
                top: `${y}%`,
                scale: String(0.75 + 0.25 * Math.min(1, depth / 0.5)),
                opacity: Math.min(1, depth / 0.25),
                zIndex: Math.round(depth * 10),
                "--glow": color,
              } as CSSProperties}
              disabled={!onOpen || !!turn}
              onClick={() => onOpen?.(ornament)}
              aria-label={`${author}-ийн чимэглэл`}
            >
              <span aria-hidden="true"><OrnamentIcon kind={ornament.kind} size={64} /></span>
              <small>{label}</small>
            </button>
          );
        }))}
      </div>

      <p className={styles.count}>
        <OrnamentIcon kind="bauble" size={20} />
        <b>{ornaments.length}</b> чимэглэл
      </p>

      {pageCount > 1 && (
        <div className={styles.pager}>
          <button type="button" aria-label="Өмнөх" disabled={currentPage === 0 || !!turn} onClick={() => turnTo(currentPage - 1)}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M11 3.5 L5.5 9 L11 14.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <span aria-live="polite">{currentPage + 1} / {pageCount}</span>
          <button type="button" aria-label="Дараах" disabled={currentPage + 1 >= pageCount || !!turn} onClick={() => turnTo(currentPage + 1)}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M7 3.5 L12.5 9 L7 14.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}
    </>
  );
}
