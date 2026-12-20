"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ApiError } from "@/lib/api";
import { fetchSeating, type SeatingTable } from "@/lib/games";
import { guestName } from "./TableSeat";
import { useSession } from "./SessionProvider";
import portal from "./new-year.module.css";
import styles from "./seating.module.css";

type State = { tables: SeatingTable[] } | "loading" | "closed" | "error";

const fold = (s: string) => s.toLocaleLowerCase("mn").replace(/\s+/g, " ").trim();

/** A sliding strip of table numbers (mine gold, the picked one centred); its guests show below */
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
  // number order (1, 2, 3…); mine stays in place, gold and picked by default
  const ordered = useMemo(() => [...tables].sort((a, b) => a.number - b.number), [tables]);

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
  // while searching, the strip only holds the tables that match
  const strip = hits ? ordered.filter((t) => hits.has(t.number)) : ordered;
  const at = shown ? strip.indexOf(shown) : -1;

  // keep the picked number in the middle of the strip (instant the first time)
  const rail = useRef<HTMLUListElement>(null);
  const placed = useRef(false);
  useEffect(() => {
    const ul = rail.current;
    const el = ul?.querySelector<HTMLElement>(`[data-no="${shownNo}"]`);
    if (!ul || !el) return;
    ul.scrollTo({ left: el.offsetLeft - (ul.clientWidth - el.offsetWidth) / 2, behavior: placed.current ? "smooth" : "instant" });
    placed.current = true;
  }, [shownNo, strip.length]);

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
    <div className={styles.strip}>
      <button type="button" className={styles.step} aria-label="Өмнөх ширээ" disabled={at <= 0}
        onClick={() => setPicked(strip[at - 1].number)}>‹</button>
      <ul ref={rail} className={styles.rail} aria-label="Ширээнүүд">{strip.map((t) => <li key={t.number}>
        <button type="button" className={styles.no} data-no={t.number} onClick={() => setPicked(t.number)}
          aria-pressed={t === shown} aria-label={`Ширээ ${t.number}${t === mine ? ", таны ширээ" : ""}`}
          data-mine={t === mine || undefined}>{t.number}</button>
      </li>)}</ul>
      <button type="button" className={styles.step} aria-label="Дараагийн ширээ" disabled={at < 0 || at >= strip.length - 1}
        onClick={() => setPicked(strip[at + 1].number)}>›</button>
    </div>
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

/** The same shape while loading: search, the strip, a panel of 10 guest lines */
function BoardSkeleton() {
  return <section className={`${styles.board} ${styles.skeleton}`} aria-busy="true" aria-label="Ширээнүүд ачаалж байна">
    <div className={styles.search}><i /></div>
    <div className={styles.strip}>
      <span className={styles.step} />
      <ul className={styles.rail}>{Array.from({ length: 12 }, (_, k) => <li key={k}><span className={styles.no} /></li>)}</ul>
      <span className={styles.step} />
    </div>
    <div className={styles.detail}>
      <header><i /></header>
      <ol className={styles.guests}>{Array.from({ length: 10 }, (_, g) => <li key={g}><i /></li>)}</ol>
    </div>
  </section>;
}
