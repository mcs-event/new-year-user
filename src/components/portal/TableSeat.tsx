"use client";

import type { TableContent } from "@/lib/games";
import { useCity } from "./CityShell";
import Reveal from "./Reveal";
import { useSession } from "./SessionProvider";
import portal from "./new-year.module.css";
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
  const { open } = useCity();
  // Before the reveal the server answers with its time and the card counts down to it
  if (!session || !profile) return null;

  return <Reveal<TableContent> key={session.token} token={session.token} id="table" title="Your Table" placeholder={<TableSkeleton framed={framed} />}>
    {({ number, guests }) => <section className={`${framed ? portal.tableHero : styles.plain} ${styles.table}`} aria-label="Your Table">
      {number == null ? <p>Танд ширээ хараахан хуваарилаагүй байна.</p> : <>
        <header>
          <h3>Ширээ <strong>#{number}</strong></h3>
          {/* Бүх ширээ: одоохондоо зөвхөн админд (backend /winter/seating ч мөн адил) */}
          {profile.admin && <button type="button" className={styles.allBtn} onClick={() => open("blocks")}>
            <span data-full>Бүх ширээ</span><span data-short>Бүгд</span> <i aria-hidden="true">→</i>
          </button>}
        </header>
        <GuestList guests={guests} />
      </>}
    </section>}
  </Reveal>;
}

/** Same frame as the table card while the seat is being fetched */
export function TableSkeleton({ label = "Миний ширээ ачаалж байна", framed = true }: { label?: string; framed?: boolean }) {
  return <section className={`${framed ? portal.tableHero : styles.plain} ${styles.table} ${styles.skeleton}`} aria-busy="true" aria-label={label}>
    <header>
      <h3>Ширээ <i style={{ width: "2.2em" }} /></h3>
    </header>
    <ul>{[62, 48, 70, 55, 44, 66, 52, 60, 46, 58].map((w, k) => <li key={k}>
      <i style={{ width: `${w}%` }} />
      <i data-tag />
    </li>)}</ul>
  </section>;
}
