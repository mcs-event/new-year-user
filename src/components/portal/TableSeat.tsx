"use client";

import type { TableContent } from "@/lib/games";
import { useCity } from "./CityShell";
import Reveal from "./Reveal";
import { useSession } from "./SessionProvider";
import midnight from "./midnight.module.css";
import { useState } from "react";
import styles from "./seating.module.css";

export function guestName(name: string) {
  return name.trim().replace(/^(.+?)\s*\((\p{L})\.?\)$/u, "$2.$1");
}

/** One table's guests; the signed-in guest is marked "Та" */
export function GuestList({ guests }: { guests: TableContent["guests"] }) {
  return <ul>{guests.map(g => <li key={g.name + g.company} data-me={g.me || undefined}>
    <span>{guestName(g.name)}</span>
    {g.me && <b>Та</b>}
    <small>{g.company}</small>
  </li>)}</ul>;
}

/** `framed={false}` inside a card that already has the lit frame (city sheet) */
export default function TableSeat({ framed = true }: { framed?: boolean }) {
  const { session, profile } = useSession();
  const [expanded, setExpanded] = useState(false);
  const { open } = useCity();
  // Before the reveal the server answers with its time and the card counts down to it
  if (!session || !profile) return null;

  return <Reveal<TableContent> key={session.token} token={session.token} id="table" title="Your Table" placeholder={<TableSkeleton framed={framed} />}>
    {({ number, guests }) => <section className={`${framed ? midnight.card : styles.plain + " " + styles.table}`} aria-label="Your Table">
      {number == null ? <p>Танд ширээ хараахан хуваарилаагүй байна.</p> : <>
        <header>
          <h3>{framed ? <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            Ширээ #{number}
          </button> : <>Ширээ <strong>#{number}</strong></>}</h3>
          {/* Бүх ширээ: өөрийн ширээтэй хамт нээгдэнэ (backend /winter/seating ч мөн адил) */}
          <button type="button" className={framed ? midnight.all : styles.allBtn} onClick={() => open("blocks")}>
            {framed ? <>
              Бүх ширээ
              <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22">
                <circle cx="11" cy="11" r="11" fill="currentColor" />
                <path d="M6 11h10m-4-4 4 4-4 4" fill="none" stroke="var(--gold)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </> : <><span data-full>Бүх ширээ</span><span data-short>Бүгд</span> <i aria-hidden="true">→</i></>}
          </button>
        </header>
        {(!framed || expanded) && <GuestList guests={guests} />}
      </>}
    </section>}
  </Reveal>;
}

/** Same frame as the table card while the seat is being fetched */
export function TableSkeleton({ label = "Миний ширээ ачаалж байна", framed = true }: { label?: string; framed?: boolean }) {
  if (framed) return <section className={midnight.card} aria-busy="true" aria-label={label}><header><h3>Ширээ …</h3></header></section>;
  return <section className={`${styles.plain} ${styles.table} ${styles.skeleton}`} aria-busy="true" aria-label={label}>
    <header>
      <h3>Ширээ <i style={{ width: "2.2em" }} /></h3>
    </header>
    <ul>{[62, 48, 70, 55, 44, 66, 52, 60, 46, 58].map((w, k) => <li key={k}>
      <i style={{ width: `${w}%` }} />
      <i data-tag />
    </li>)}</ul>
  </section>;
}
