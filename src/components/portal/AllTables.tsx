"use client";

import { useEffect, useMemo, useState } from "react";
import { ApiError } from "@/lib/api";
import { fetchSeating, type SeatingTable } from "@/lib/games";
import { guestName } from "./TableSeat";
import { useSession } from "./SessionProvider";
import portal from "./new-year.module.css";
import styles from "./seating.module.css";

type State = { tables: SeatingTable[] } | "loading" | "closed" | "error";

const fold = (s: string) => s.toLocaleLowerCase("mn").replace(/\s+/g, " ").trim();

/** One quiet list: a row per table (number + who sits there), tap to see everyone; mine first */
export default function AllTables() {
  const { session } = useSession();
  const token = session?.token;
  const [state, setState] = useState<State>("loading");
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [opened, setOpened] = useState<Set<number> | null>(null);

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
  const open = opened ?? new Set(mine ? [mine.number] : []);
  const toggle = (n: number) => {
    const next = new Set(open);
    if (!next.delete(n)) next.add(n);
    setOpened(next);
  };

  const q = fold(query);
  const rows = useMemo(() => {
    const ordered = mine ? [mine, ...tables.filter((t) => t !== mine)] : tables;
    return ordered.flatMap((t) => {
      if (!q) return [{ table: t, match: null as Set<number> | null }];
      const match = new Set(t.guests.flatMap((g, i) => fold(`${guestName(g.name)} ${g.name} ${g.company}`).includes(q) ? [i] : []));
      return match.size ? [{ table: t, match }] : [];
    });
  }, [tables, mine, q]);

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
    {rows.length ? <ul className={styles.rows}>{rows.map(({ table, match }) => {
      const isMine = table === mine;
      const isOpen = !!match || open.has(table.number);
      const preview = table.guests.slice(0, 3).map((g) => guestName(g.name)).join(", ");
      return <li key={table.number} data-mine={isMine || undefined} data-open={isOpen || undefined}>
        <button type="button" className={styles.row} aria-expanded={isOpen} onClick={() => toggle(table.number)} disabled={!!match}>
          <b className={styles.no}>{table.number}</b>
          <span className={styles.who}>
            {isMine && <em>Таны ширээ</em>}
            <span>{preview}{table.guests.length > 3 && <small> +{table.guests.length - 3}</small>}</span>
          </span>
          {!match && <i aria-hidden="true">›</i>}
        </button>
        {isOpen && <ol className={styles.guests}>{table.guests.map((g, i) => <li key={g.name + g.company}
          data-me={g.me || undefined} data-hit={match?.has(i) || undefined}>
          <span>{guestName(g.name)}</span>
          {g.me && <b>Та</b>}
          <small>{g.company}</small>
        </li>)}</ol>}
      </li>;
    })}</ul> : <p className={styles.empty}>Олдсонгүй</p>}
  </section>;
}

/** The list's own shape while loading: search, my table open with 10 guests, then closed rows */
function BoardSkeleton() {
  return <section className={`${styles.board} ${styles.skeleton}`} aria-busy="true" aria-label="Ширээнүүд ачаалж байна">
    <div className={styles.search}><i /></div>
    <ul className={styles.rows}>{Array.from({ length: 6 }, (_, k) => <li key={k} data-mine={k === 0 || undefined}>
      <div className={styles.row}>
        <b className={styles.no} />
        <span className={styles.who}><i /></span>
      </div>
      {k === 0 && <ol className={styles.guests}>{Array.from({ length: 10 }, (_, g) => <li key={g}><i /></li>)}</ol>}
    </li>)}</ul>
  </section>;
}
