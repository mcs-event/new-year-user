"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "../deco-tree.module.css";

export default function Modal({
  title,
  onClose,
  children,
}: {
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);

  return (
    <dialog
      ref={ref}
      className={styles.modal}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
    >
      <header>
        <h2>{title}</h2>
        <button type="button" className={styles.close} aria-label="Хаах" onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3.5 3.5 L12.5 12.5 M12.5 3.5 L3.5 12.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </button>
      </header>
      {children}
    </dialog>
  );
}
