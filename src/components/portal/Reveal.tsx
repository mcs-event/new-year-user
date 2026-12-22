"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { devChangeEvent, fetchReveal, type Reveal as RevealState, type RevealId } from "@/lib/games";
import { mn } from "@/locales/mn";
import { BigCountdown, useCountdown } from "./Countdown";
import styles from "./new-year.module.css";

const t = mn.reveal;
const seenKey = (id: RevealId) => `mcstnRevealSeen:${id}`;

/** Asks the server whether a locked screen is open; the content only exists in its answer. */
function useReveal<C>(token: string, id: RevealId) {
  const [state, setState] = useState<RevealState<C> | null>(null);
  const [failed, setFailed] = useState(false);
  const [parting, setParting] = useState(false);
  const locked = useRef(false);
  const request = useRef<symbol | null>(null);
  const load = useCallback(() => {
    const current = Symbol();
    request.current = current;
    return fetchReveal<C>(token, id).then((r) => {
      if (current !== request.current) return;
      let animate = locked.current && r.open;
      if (r.open) {
        try {
          animate ||= localStorage.getItem(seenKey(id)) !== "1";
          localStorage.setItem(seenKey(id), "1");
        } catch { /* storage unavailable */ }
      }
      locked.current = !r.open;
      // Mount the curtain and its content together so the content never flashes first.
      setParting(animate);
      setState(r);
      setFailed(false);
    }).catch(() => { if (current === request.current) setFailed(true); });
  }, [token, id]);
  useEffect(() => {
    const first = window.setTimeout(load, 0);
    window.addEventListener(devChangeEvent, load);
    return () => { request.current = null; window.clearTimeout(first); window.removeEventListener(devChangeEvent, load); };
  }, [load]);
  return { state, failed, load, parting, setParting };
}

/** Closed blue curtain, a spotlight and a lit sign: a line of text, or a countdown to the reveal. */
export function ComingSoon({ title, line, revealAt, onZero }: {
  title: string; line?: string; revealAt?: string; onZero?: () => Promise<void>;
}) {
  // two curtains can share a page (my table, then the agenda)
  const titleId = useId();
  return <section className={styles.soonStage} aria-labelledby={titleId}>
    <i className={styles.soonDrape} aria-hidden="true" />
    <i className={styles.soonDrape} data-right aria-hidden="true" />
    <i className={styles.soonSpot} aria-hidden="true" />
    <i className={styles.soonValance} aria-hidden="true" />
    <div className={styles.soonBody}>
      <p className={styles.kicker}>{t.soon}</p>
      <h2 id={titleId} className={styles.soonSign}>{title}</h2>
      {revealAt
        ? <SoonCountdown revealAt={revealAt} onZero={onZero} />
        : line && <p className={styles.soonLine}>{line}</p>}
    </div>
  </section>;
}

function SoonCountdown({ revealAt, onZero }: { revealAt: string; onZero?: () => Promise<void> }) {
  const seconds = useCountdown(Date.parse(revealAt));
  useEffect(() => {
    if (seconds !== 0 || !onZero) return;
    // Retry after each response until the server releases the program.
    let active = true;
    const check = async () => {
      await onZero();
      if (active) timer = window.setTimeout(check, 3000);
    };
    let timer = window.setTimeout(check, 0);
    return () => { active = false; window.clearTimeout(timer); };
  }, [seconds, onZero]);
  return <>
    <BigCountdown steady seconds={seconds} doneText={t.opening} label={t.left} />
  </>;
}

/**
 * A screen that stays behind the curtain until its reveal date (server config/reveals.ts).
 * When it opens (the date passes while watching, or the first visit after it) the
 * curtain parts once.
 */
export default function Reveal<C>({ token, id, title, children, placeholder }: {
  token: string; id: RevealId; title: string; children: (content: C) => ReactNode;
  /** Shown while the server is asked; defaults to an empty card */
  placeholder?: ReactNode;
}) {
  const { state, failed, load, parting, setParting } = useReveal<C>(token, id);
  if (failed && !state) return <div className={styles.card}>
    <p role="alert">{t.error}</p>
    <button className={styles.secondary} onClick={load}>{t.retry}</button>
  </div>;
  if (!state) return placeholder ?? <div className={styles.card} aria-busy="true" />;
  if (!state.open && !state.revealAt) return null;
  if (!state.open) return <ComingSoon title={title} revealAt={state.revealAt ?? undefined} onZero={load} />;
  return <div className={styles.revealed}>
    {children(state.content)}
    {parting && <div className={styles.parting} aria-hidden="true" onAnimationEnd={(e) => { if (e.target === e.currentTarget) setParting(false); }}>
      <i className={styles.soonDrape} /><i className={styles.soonDrape} data-right />
    </div>}
  </div>;
}
