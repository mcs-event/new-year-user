"use client";

import OrnamentIcon from "./OrnamentIcon";
import type { Ornament } from "../types";
import Modal from "./Modal";
import styles from "../deco-tree.module.css";

/** Чимэглэлийн захиа: эзэн өөрт ирснийг, зочин өөрийн бичснийг уншина */
export default function LetterModal({
  ornament,
  title,
  toName,
  onClose,
}: {
  ornament: Ornament;
  title: string;
  toName: string;
  onClose: () => void;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      {/* Захиа бичих үеийн цаастай ижил: дээд талд чимэглэл, To / шугамтай мөр / From */}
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
    </Modal>
  );
}
