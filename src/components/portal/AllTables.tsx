"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { ApiError } from "@/lib/api";
import { fetchSeating, type SeatingTable } from "@/lib/games";
import { guestName } from "./TableSeat";
import { useSession } from "./SessionProvider";
import portal from "./new-year.module.css";
import styles from "./seating.module.css";

type State = { tables: SeatingTable[] } | "loading" | "closed" | "error";

const fold = (s: string) => s.toLocaleLowerCase("mn").replace(/\s+/g, " ").trim();

/** A grid of table numbers (mine first, gold); tap one and its guests show in the panel below */
export default function AllTables() {
  const { session } = useSession();
  const token = session?.token;
  const [state, setState] = useState<State>("loading");
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    if (!token) return;
    let live = true;
    fetchSeating(token)
      .then((r) => { if (live) setState(r); })
      .catch((e) => { if (live) setState(e instanceof ApiError && e.status === 404 ? "closed" : "error"); });
    return () => { live = false; };
  }, [token, attempt]);

  const tables = useMemo(() => (typeof state === "object" ? state.tables : []), [state]);
  const mine = tables.find((t) => t.guests.some((g) => g.me));
  const ordered = useMemo(() => (mine ? [mine, ...tables.filter((t) => t !== mine)] : tables), [tables, mine]);

  const q = fold(query);
  // table number → which guests match the search (only while searching)
  const hits = useMemo(() => {
    if (!q) return null;
    const m = new Map<number, Set<number>>();
    for (const t of ordered) {
      const i = t.guests.flatMap((g, k) => fold(`${guestName(g.name)} ${g.name} ${g.company}`).includes(q) ? [k] : []);
      if (i.length) m.set(t.number, new Set(i));
    }
    return m;
  }, [ordered, q]);

  const wanted = picked ?? mine?.number ?? ordered[0]?.number;
  // while searching, jump to the first match unless the picked table matches too
  const shownNo = hits && !hits.has(wanted ?? -1) ? hits.keys().next().value : wanted;
  const shown = ordered.find((t) => t.number === shownNo);
  const match = shown && hits?.get(shown.number);

  if (state === "loading") return <BoardSkeleton />;
  if (state === "closed" || state === "error") return <section className={portal.card}>
    <p role="alert">{state === "closed" ? "Ширээний хуваарилалт хараахан нээгдээгүй байна." : "Ширээнүүдийг ачаалж чадсангүй."}</p>
    {state === "error" && <button className={portal.secondary} onClick={() => { setState("loading"); setAttempt((n) => n + 1); }}>Дахин оролдох</button>}
  </section>;

  return <section className={styles.board} aria-label="Бүх ширээ">
    <label className={styles.search}>
      <span className={styles.srOnly}>Хайх</span>
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
        placeholder="Нэр эсвэл компани" autoComplete="off" enterKeyHint="search" />
    </label>
    <ul className={styles.grid} style={{ "--n": ordered.length } as CSSProperties} aria-label="Ширээнүүд">{ordered.map((t) => <li key={t.number}>
      <button type="button" className={styles.no} onClick={() => setPicked(t.number)}
        aria-pressed={t === shown} aria-label={`Ширээ ${t.number}${t === mine ? ", таны ширээ" : ""}`}
        data-mine={t === mine || undefined} data-dim={(hits && !hits.has(t.number)) || undefined}>{t.number}</button>
    </li>)}</ul>
    <div className={styles.detail} aria-live="polite">
      {shown ? <>
        <header>
          <h3>Ширээ <strong>#{shown.number}</strong></h3>
          {shown === mine && <em>Таны ширээ</em>}
        </header>
        <ol className={styles.guests}>{shown.guests.map((g, i) => <li key={g.name + g.company}
          data-me={g.me || undefined} data-hit={match?.has(i) || undefined}>
          <span>{guestName(g.name)}</span>
          {g.me && <b>Та</b>}
          <small>{g.company}</small>
        </li>)}</ol>
      </> : <p className={styles.empty}>Олдсонгүй</p>}
    </div>
  </section>;
}

/** The same shape while loading: search, a grid of tiles, a panel of 10 guest lines */
function BoardSkeleton() {
  return <section className={`${styles.board} ${styles.skeleton}`} aria-busy="true" aria-label="Ширээнүүд ачаалж байна">
    <div className={styles.search}><i /></div>
    <ul className={styles.grid} style={{ "--n": 19 } as CSSProperties}>{Array.from({ length: 19 }, (_, k) => <li key={k}><span className={styles.no} /></li>)}</ul>
    <div className={styles.detail}>
      <header><i /></header>
      <ol className={styles.guests}>{Array.from({ length: 10 }, (_, g) => <li key={g}><i /></li>)}</ol>
    </div>
  </section>;
}
