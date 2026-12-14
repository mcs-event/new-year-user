"use client";

import { useState } from "react";
import type { PortalSession } from "@/lib/session";
import OrnamentIcon from "./OrnamentIcon";
import type { Ornament } from "../types";
import { useTree } from "../useTree";
import Modal from "./Modal";
import PeopleDialog from "./PeopleDialog";
import TreeScene from "./TreeScene";
import TreeSkeleton from "./TreeSkeleton";
import styles from "../deco-tree.module.css";

export default function MyTree({
  session,
  onVisit,
}: {
  session: PortalSession;
  onVisit: (ownerId: string) => void;
}) {
  const { tree, error } = useTree(session, session.user.id);
  const [opened, setOpened] = useState<Ornament | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    await navigator.clipboard.writeText(
      `${window.location.origin}/tree/${encodeURIComponent(session.user.id)}`,
    );
    setCopied(true);
  }

  return (
    <>
      <header className={styles.heading}>
        <h2>Миний гацуур</h2>
      </header>

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {tree ? (
        <>
          <TreeScene ornaments={tree.ornaments} onOpen={setOpened} />
          {tree.ornaments.length === 0 && (
            <p className={styles.hint}>
              Одоогоор хоосон байна. Линкээ хуваалцаарай!
            </p>
          )}
        </>
      ) : (
        !error && <TreeSkeleton />
      )}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primary}
          onClick={() => setChoosing(true)}
        >
          Хамт олны мод чимэглэх
        </button>
        <button
          type="button"
          className={styles.secondary}
          onClick={() => void copyLink()}
        >
          {copied ? "Хуулагдлаа ✓" : "Миний модны линк"}
        </button>
      </div>

      {choosing && (
        <PeopleDialog
          session={session}
          onClose={() => setChoosing(false)}
          onPick={(ownerId) => {
            setChoosing(false);
            onVisit(ownerId);
          }}
        />
      )}

      {opened && (
        <Modal title="Танд ирсэн захиа" onClose={() => setOpened(null)}>
          {/* Захиа бичих үеийн цаастай ижил: дээд талд чимэглэл, To / шугамтай мөр / From */}
          <div className={styles.paper}>
            <div className={styles.paperBadge} aria-hidden="true">
              <OrnamentIcon kind={opened.kind} size={58} />
            </div>
            <p className={styles.paperTo}>To. {session.user.name}</p>
            <p className={styles.paperMessage}>{opened.message}</p>
            <div className={styles.paperFoot}>
              <p className={styles.paperFrom}>
                From. {opened.authorName ?? "Нууц"}
                {opened.authorCompany && (
                  <span className={styles.paperCompany}>
                    {" "}
                    {`(${opened.authorCompany})`}
                  </span>
                )}
              </p>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
