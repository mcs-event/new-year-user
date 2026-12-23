"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FINAL_CLOSE, devChangeEvent, fetchBoard, formatNumber, getDevNow, nowMs, type Board } from "@/lib/games";
import { mn } from "@/locales/mn";
import portal from "@/components/portal/new-year.module.css";
import games from "./games.module.css";
import styles from "./final-message.module.css";

const t = mn.finalMessage;
const CHECK_MS = 60_000;
/** Phones reach 17:00 together: spread their first request over a few seconds */
const SPREAD_MS = 4_000;

export type FinalResult = {
  points: number;
  /** null: organisers and accounts that are not on the public board */
  rank: number | null;
  prize: number | null;
  /** From 17:10 the place can't change */
  settled: boolean;
};

/** DEV panel preview: shows the message with example numbers */
export const finalPreviewEvent = "mcstn-final-preview";
export const previewFinal = (result: FinalResult) =>
  window.dispatchEvent(new CustomEvent<FinalResult>(finalPreviewEvent, { detail: result }));

function resultOf(board: Board): FinalResult | null {
  const { me } = board;
  if (!board.final || me.points <= 0) return null;
  const rank = me.hidden || me.organizer ? null : me.rank;
  const prize = rank === null ? null : board.prizes.find((p) => rank >= p.from && rank <= p.to)?.amount ?? null;
  return { points: me.points, rank, prize, settled: !!board.settled };
}

// Remembers the place it was shown with. A DEV clock never marks the real message as seen.
const store = () => (getDevNow() ? sessionStorage : localStorage);
const seenKey = (userId: string) => `mcstnFinalSeen:${userId}`;
function readSeen(userId: string) {
  try { return store().getItem(seenKey(userId)); } catch { return null; }
}
function writeSeen(userId: string, value: string) {
  try { store().setItem(seenKey(userId), value); } catch { /* private mode */ }
}

/**
 * The goodbye message for everyone who scored in the challenge: at 24 Dec 17:00 if the app is
 * open, otherwise on the next visit. Shown once; again only if the place moved before 17:10.
 * `hold` keeps it back while a game, the curtain or the fireworks are on screen.
 */
export default function FinalMessage({ token, userId, hold, onBoard }: {
  token: string; userId: string; hold: boolean; onBoard: () => void;
}) {
  const [result, setResult] = useState<FinalResult | null>(null);
  const seen = useRef<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let live = true;
    let done = false;
    let timer = 0;
    const plan = (ms: number) => { window.clearTimeout(timer); timer = window.setTimeout(check, ms); };
    function check() {
      if (!live || done) return;
      const wait = FINAL_CLOSE - nowMs();
      // At most a minute at a time: a sleeping phone or a changed clock can't miss it for long
      if (wait > 0) { plan(Math.min(wait + Math.random() * SPREAD_MS, CHECK_MS)); return; }
      fetchBoard(token).then((board) => {
        if (!live) return;
        const next = resultOf(board);
        done = !!board.settled;
        if (next && (seen.current ?? readSeen(userId)) !== String(next.rank)) setResult(next);
        else setResult((shown) => (shown && next ? next : shown));
        if (!done) plan(CHECK_MS);
      }).catch(() => { if (live) plan(CHECK_MS); });
    }
    const recheck = () => { done = false; plan(0); };
    const onVisible = () => { if (!document.hidden && !done) plan(0); };
    const onPreview = (e: Event) => setResult((e as CustomEvent<FinalResult>).detail);
    plan(0);
    window.addEventListener(devChangeEvent, recheck);
    window.addEventListener(finalPreviewEvent, onPreview);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      live = false;
      window.clearTimeout(timer);
      window.removeEventListener(devChangeEvent, recheck);
      window.removeEventListener(finalPreviewEvent, onPreview);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [token, userId]);

  const visible = !!result && !hold;
  useEffect(() => {
    if (visible && !dialog.current?.open) dialog.current?.showModal();
  }, [visible]);

  const close = useCallback(() => {
    if (result) {
      seen.current = String(result.rank);
      writeSeen(userId, seen.current);
    }
    setResult(null);
  }, [result, userId]);

  if (!visible) return null;
  const { points, rank, prize, settled } = result;
  const won = prize !== null;
  const title = !won ? t.thanksTitle : settled ? t.wonTitle : t.wonSoonTitle;
  const line = !won ? t.thanksLine : settled ? t.wonLine(formatNumber(prize)) : t.wonSoonLine;

  return <dialog ref={dialog} className={styles.dialog} data-won={won || undefined}
    aria-labelledby="final-title" aria-describedby="final-line" onCancel={(e) => { e.preventDefault(); close(); }}>
    <div className={`${portal.signFrame} ${styles.frame}`}>
      <div className={styles.body}>
        <p className={portal.kicker}>{t.kicker}</p>
        <h2 id="final-title" className={styles.title}>{title}</h2>
        <div className={games.resultNums} data-one={rank === null || undefined}>
          {rank !== null && <div><strong>{rank}</strong><span>{t.place}</span></div>}
          <div><strong>{formatNumber(points)}</strong><span>{t.points}</span></div>
        </div>
        <p id="final-line" className={styles.line}>{line}</p>
        {rank !== null && !settled && <p className={styles.note}>{t.settling}</p>}
        {nowMs() < FINAL_CLOSE + 60 * 60_000 && <p className={styles.line}>{won ? t.show : t.thanksShow}</p>}
        <div className={games.stack}>
          <button className={portal.primary} onClick={() => { close(); onBoard(); }}>{t.board}</button>
          <button className={portal.secondary} onClick={close}>{t.close}</button>
        </div>
      </div>
    </div>
  </dialog>;
}
