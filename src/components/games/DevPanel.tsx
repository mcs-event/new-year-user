"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { devCleanFuture, devClear, devFill, devLogin, devReset, devSchedule, devUsers, getDevAnswer, getDevNow, getDevReveal, setDevAnswer, setDevNow, setDevReveal, type GameType } from "@/lib/games";
import { storeSession, type PortalSession } from "@/lib/session";
import { dateLabel, gameNames, mn } from "@/locales/mn";
import { previewFinal } from "./FinalMessage";
import styles from "./games.module.css";

const t = mn.dev;
// 13–25 Dec: one day before the start and one after the close
const DAYS = Array.from({ length: 13 }, (_, i) => `2026-12-${String(13 + i).padStart(2, "0")}`);
const ubParts = (iso: string) => {
  const local = new Date(Date.parse(iso) + 8 * 3600_000).toISOString();
  return { day: local.slice(0, 10), time: local.slice(11, 16) };
};

/**
 * Floating developer tools (GAMES_SPEC §11). Shown only to admins and test accounts
 * (session.user.dev); the API refuses its endpoints for everyone else.
 */
export default function DevPanel({ token, email }: { token: string; email: string }) {
  const [users, setUsers] = useState<{ id: string; name: string; email: string }[] | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [override, setOverride] = useState<string | null>(null);
  const [day, setDay] = useState("2026-12-15");
  const [time, setTime] = useState("10:00");
  const [note, setNote] = useState("");
  const [showAnswer, setShowAnswer] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [games, setGames] = useState<Record<string, GameType>>({});
  /** The DEV button sits in the top bar, before the day/night button (CityShell's slot) */
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const find = window.setTimeout(() => setSlot(document.getElementById("dev-slot")), 0);
    return () => window.clearTimeout(find);
  }, []);

  useEffect(() => {
    devUsers(token).then(setUsers).catch(() => setUsers(null));
    devSchedule(token).then((s) => setGames(Object.fromEntries(s.map((d) => [d.day, d.game])))).catch(() => {});
    const first = window.setTimeout(() => {
      const now = getDevNow();
      setOverride(now);
      setShowAnswer(getDevAnswer());
      setReveal(getDevReveal());
      if (now) { const p = ubParts(now); setDay(p.day); setTime(p.time); }
    }, 0);
    return () => window.clearTimeout(first);
  }, [token]);

  if (!users) return null;

  /** Picking a day or a time takes effect at once; the button re-applies after "real clock". */
  function apply(nextDay = day, nextTime = time) {
    if (!/^\d{2}:\d{2}$/.test(nextTime)) return; // time field half-typed
    const iso = `${nextDay}T${nextTime}:00+08:00`;
    setDevNow(iso); setOverride(iso); setNote("");
  }

  function realClock() {
    setDevNow(null); setOverride(null); setNote("");
  }

  async function switchUser(next: string) {
    const session = await devLogin(token, next) as PortalSession;
    storeSession(session);
    window.location.reload();
  }

  async function reset() {
    try {
      const r = await devReset(token, day);
      setNote(`${dateLabel(r.day)}: ${t.resetDone(r.reset)}`);
      setDevNow(getDevNow()); // refresh the game card
    } catch (e) { setNote(String(e instanceof Error ? e.message : e)); }
  }

  async function cleanFuture() {
    try {
      const r = await devCleanFuture(token);
      setNote(t.cleanedFuture(r.removed, r.after));
      setDevNow(getDevNow()); // refresh the game card and the strip
    } catch (e) { setNote(String(e instanceof Error ? e.message : e)); }
  }

  async function fill() {
    setNote("…");
    try {
      const r = await devFill(token);
      setNote(t.filled(r.players, r.upTo));
    } catch (e) { setNote(String(e instanceof Error ? e.message : e)); }
  }

  async function clear() {
    try { setNote(t.cleared((await devClear(token)).removed)); } catch (e) { setNote(String(e instanceof Error ? e.message : e)); }
  }

  const shown = override ? ubParts(override) : null;

  const toggle = <button className={styles.devToggle} data-on={override ? "" : undefined} data-inline={slot ? undefined : ""}
    aria-haspopup="dialog" aria-controls="dev-panel" onClick={() => {
      dialog.current?.showModal();
      body.current?.scrollTo(0, 0);
    }}>
    {t.open}
  </button>;

  return <>
    {slot ? createPortal(toggle, slot) : toggle}
    <dialog ref={dialog} id="dev-panel" className={styles.devPanel} aria-labelledby="dev-title">
      <div className={styles.devHead}>
        <h2 id="dev-title">{t.title}</h2>
        <button className={styles.devBtn} onClick={() => dialog.current?.close()}>{t.close}</button>
      </div>

      <div ref={body} className={styles.devBody}>
        <p className={styles.devStatus} role="status">{shown ? t.override(shown.day, shown.time) : t.realClock}</p>
        <div className={styles.devFields}>
          <label><span>{t.day}</span>
            <select aria-label={t.day} value={day} onChange={(e) => { setDay(e.target.value); apply(e.target.value, time); }}>
              {DAYS.map((d) => <option key={d} value={d}>{d !== day && games[d] ? `${dateLabel(d)} · ${gameNames[games[d]]}` : dateLabel(d)}</option>)}
            </select>
          </label>
          <label>{t.time}
            <input type="time" value={time} onChange={(e) => { setTime(e.target.value); apply(day, e.target.value); }} />
          </label>
        </div>
        {games[day] && <p className={styles.devNote}>{gameNames[games[day]]}</p>}
        <div className={styles.devRow}>
          <button className={styles.devBtn} aria-pressed={!!override} onClick={() => apply()}>{t.apply}</button>
          <button className={styles.devBtn} aria-pressed={!override} onClick={realClock}>{t.realClock}</button>
        </div>
        <button className={styles.devBtn} aria-pressed={showAnswer}
          onClick={() => { setDevAnswer(!showAnswer); setShowAnswer(!showAnswer); }}>
          {showAnswer ? "☑" : "☐"} {t.showAnswer}
        </button>
        <button className={styles.devBtn} aria-pressed={reveal}
          onClick={() => { setDevReveal(!reveal); setReveal(!reveal); }}>
          {reveal ? "☑" : "☐"} {t.previewReveal}
        </button>

        <h2>{t.finalPreview}</h2>
        <div className={styles.devRow}>
          {([
            [t.finalWon, { points: 6240, rank: 12, prize: 20_000, settled: true }],
            [t.finalThanks, { points: 2180, rank: 87, prize: null, settled: true }],
            [t.finalSoon, { points: 6240, rank: 12, prize: 20_000, settled: false }],
          ] as const).map(([label, result]) => <button key={label} className={styles.devBtn}
            onClick={() => { dialog.current?.close(); previewFinal(result); }}>{label}</button>)}
        </div>

        <h2>{t.users}</h2>
        <ul className={styles.devUsers}>
          {users.map((u) => <li key={u.id}>
            <button className={styles.devBtn} aria-pressed={u.email === email}
              onClick={() => void switchUser(u.email)}>
              <span>{u.name}{u.email === email ? ` (${t.current})` : ""}</span>
              <span className={styles.devEmail}>{u.email}</span>
            </button>
          </li>)}
        </ul>

        <button className={styles.devBtn} onClick={() => void reset()}>{t.reset}</button>
        <button className={styles.devBtn} onClick={() => void cleanFuture()}>{t.cleanFuture}</button>
        <div className={styles.devRow}>
          <button className={styles.devBtn} onClick={() => void fill()}>{t.fill}</button>
          <button className={styles.devBtn} onClick={() => void clear()}>{t.clear}</button>
        </div>
        {note && <p className={styles.devStatus} role="status">{note}</p>}
        <p className={styles.devNote}>{t.later}</p>
      </div>
    </dialog>
  </>;
}
