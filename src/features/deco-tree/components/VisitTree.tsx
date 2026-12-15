"use client";

import { useState } from "react";
import type { PortalSession } from "@/lib/session";
import type { Ornament } from "../types";
import { useTree } from "../useTree";
import HangOrnamentDialog from "./HangOrnamentDialog";
import LetterModal from "./LetterModal";
import PeopleDialog from "./PeopleDialog";
import TreeScene from "./TreeScene";
import TreeSkeleton from "./TreeSkeleton";
import styles from "../deco-tree.module.css";

export default function VisitTree({
  session,
  ownerId,
  onBack,
  onVisit,
}: {
  session: PortalSession;
  ownerId: string;
  onBack: () => void;
  /** Өөр хүний мод руу шилжих (хамт олны жагсаалтаас сонгоход) */
  onVisit: (ownerId: string) => void;
}) {
  const { tree, setTree, error } = useTree(session, ownerId);
  const [hanging, setHanging] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [opened, setOpened] = useState<Ornament | null>(null);

  function onHung(ornament: Ornament) {
    setTree(
      (current) =>
        current && {
          ...current,
          ornaments: [...current.ornaments, ornament],
          myOrnamentId: ornament.id,
        },
    );
    setHanging(false);
  }

  return (
    <>
      <header className={styles.heading}>
        <h2>{tree ? `${tree.owner.name}-ийн гацуур` : "Гацуур"}</h2>
      </header>

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {tree ? (
        // Backend зочинд зөвхөн өөрийнх нь захиаг илгээдэг тул зөвхөн тэр чимэглэл нээгдэнэ
        <TreeScene ornaments={tree.ornaments} highlightId={tree.myOrnamentId} onOpen={setOpened} />
      ) : (
        !error && <TreeSkeleton />
      )}

      <div className={styles.actions}>
        {tree &&
          (tree.myOrnamentId ? (
            <p className={styles.done}>✦ Та энэ модыг чимэглэсэн байна</p>
          ) : (
            <button
              type="button"
              className={styles.primary}
              onClick={() => setHanging(true)}
            >
              Чимэглэл өлгөх
            </button>
          ))}
        <button
          type="button"
          className={styles.secondary}
          onClick={() => setChoosing(true)}
        >
          Хамт олны мод чимэглэх
        </button>
        <button type="button" className={styles.secondary} onClick={onBack}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" style={{ marginRight: 8 }}>
            <path d="M11 3.5 L5.5 9 L11 14.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Миний гацуур
        </button>
      </div>

      {choosing && (
        <PeopleDialog
          session={session}
          onClose={() => setChoosing(false)}
          onPick={(nextOwnerId) => {
            setChoosing(false);
            onVisit(nextOwnerId);
          }}
        />
      )}

      {opened && tree && (
        <LetterModal
          ornament={opened}
          title="Таны бичсэн захиа"
          toName={tree.owner.name}
          onClose={() => setOpened(null)}
        />
      )}

      {hanging && tree && (
        <HangOrnamentDialog
          session={session}
          ownerId={ownerId}
          ownerName={tree.owner.name}
          onClose={() => setHanging(false)}
          onHung={onHung}
        />
      )}
    </>
  );
}
