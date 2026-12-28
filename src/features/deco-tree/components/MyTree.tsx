"use client";

import { useState } from "react";
import type { PortalSession } from "@/lib/session";
import type { Ornament } from "../types";
import { downloadLetters } from "../downloadLetters";
import { useTree } from "../useTree";
import LetterModal from "./LetterModal";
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
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const letters = tree?.ornaments.filter((ornament) => ornament.message) ?? [];

  async function copyLink() {
    await navigator.clipboard.writeText(
      `${window.location.origin}/tree/${encodeURIComponent(session.user.id)}`,
    );
    setCopied(true);
  }

  async function onDownload() {
    setDownloading(true);
    setDownloadError("");
    try {
      await downloadLetters(letters, session.user.name);
    } catch {
      setDownloadError("Захиануудыг татаж чадсангүй. Дахин оролдоно уу.");
    } finally {
      setDownloading(false);
    }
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
        {letters.length > 0 && (
          <button
            type="button"
            className={styles.secondary}
            disabled={downloading}
            onClick={() => void onDownload()}
          >
            {downloading ? "Татаж байна…" : "Захиануудаа татах"}
          </button>
        )}
        {downloadError && (
          <p role="alert" className={styles.error}>
            {downloadError}
          </p>
        )}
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
        <LetterModal
          ornament={opened}
          letters={letters}
          title="Танд ирсэн захиа"
          toName={session.user.name}
          onClose={() => setOpened(null)}
        />
      )}
    </>
  );
}
