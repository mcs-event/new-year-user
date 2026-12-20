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

export default function TableSeat() {
  const { session, profile } = useSession();
  const { open } = useCity();
  if (!session || !profile?.seatingVisible) return null;

  return <Reveal<TableContent> key={session.token} token={session.token} id="table" title="Миний ширээ" placeholder={<TableSkeleton />}>
    {({ number, guests }) => <section className={`${portal.tableHero} ${styles.table}`} aria-label="Миний ширээ">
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
export function TableSkeleton({ label = "Миний ширээ ачаалж байна" }: { label?: string }) {
  return <section className={`${portal.tableHero} ${styles.table} ${styles.skeleton}`} aria-busy="true" aria-label={label}>
    <header>
      <h3>Ширээ <i style={{ width: "2.2em" }} /></h3>
      <i style={{ width: 52 }} />
    </header>
    <ul>{[62, 48, 70, 55, 44, 66].map((w, k) => <li key={k}>
      <i style={{ width: `${w}%` }} />
      <i data-tag />
    </li>)}</ul>
  </section>;
}
