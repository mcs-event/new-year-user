"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import OrnamentIcon from "./OrnamentIcon";
import type { Ornament } from "../types";
import Modal from "./Modal";
import styles from "../deco-tree.module.css";

/** Захиа бичих үеийн цаастай ижил: дээд талд чимэглэл, To / шугамтай мөр / From */
function LetterPaper({ ornament, toName }: { ornament: Ornament; toName: string }) {
  return (
    <div className={styles.paper}>
      <div className={styles.paperBadge} aria-hidden="true">
        <OrnamentIcon kind={ornament.kind} size={58} />
      </div>
      <p className={styles.paperTo}>To. {toName}</p>
      <p className={styles.paperMessage}>{ornament.message}</p>
      <div className={styles.paperFoot}>
        <p className={styles.paperFrom}>
          From. {ornament.authorName ?? "Нууц"}
          {ornament.authorCompany && (
            <span className={styles.paperCompany}>
              {" "}
              {`(${ornament.authorCompany})`}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}

/**
 * Чимэглэлийн захиа: эзэн өөрт ирснийг, зочин өөрийн бичснийг уншина.
 * letters өгвөл ornament-аас эхлээд хажуу тийш гүйлгэх, сум, ←/→ товчоор бусдыг нь уншина.
 */
export default function LetterModal({
  ornament,
  letters = [ornament],
  title,
  toName,
  onClose,
}: {
  ornament: Ornament;
  letters?: Ornament[];
  title: string;
  toName: string;
  onClose: () => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [initialIndex] = useState(() =>
    Math.max(0, letters.findIndex((letter) => letter.id === ornament.id)),
  );
  const [index, setIndex] = useState(initialIndex);

  // Modal-ийн effect түрүүлж ажиллаж dialog-ийг нээдэг тул энд өргөн нь хэмжигдэнэ
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollLeft = initialIndex * track.clientWidth;
    track.focus({ preventScroll: true });
  }, [initialIndex]);

  function goTo(nextIndex: number) {
    const track = trackRef.current;
    if (!track || nextIndex < 0 || nextIndex >= letters.length) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({
      left: nextIndex * track.clientWidth,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    goTo(event.key === "ArrowLeft" ? index - 1 : index + 1);
  }

  return (
    <Modal title={title} onClose={onClose}>
      <div onKeyDown={onKeyDown}>
        <div
          ref={trackRef}
          className={styles.letterTrack}
          tabIndex={-1}
          onScroll={(event) => {
            const { scrollLeft, clientWidth } = event.currentTarget;
            if (clientWidth > 0) setIndex(Math.round(scrollLeft / clientWidth));
          }}
        >
          {letters.map((letter) => (
            <div key={letter.id} className={styles.letterSlide}>
              <LetterPaper ornament={letter} toName={toName} />
            </div>
          ))}
        </div>

        {letters.length > 1 && (
          <div className={`${styles.pager} ${styles.letterPager}`}>
            <button type="button" aria-label="Өмнөх захиа" disabled={index === 0} onClick={() => goTo(index - 1)}>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M11 3.5 L5.5 9 L11 14.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <span aria-live="polite">{index + 1} / {letters.length}</span>
            <button type="button" aria-label="Дараагийн захиа" disabled={index + 1 >= letters.length} onClick={() => goTo(index + 1)}>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M7 3.5 L12.5 9 L7 14.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
