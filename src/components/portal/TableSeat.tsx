"use client";

import type { TableContent } from "@/lib/games";
import Reveal from "./Reveal";
import { useSession } from "./SessionProvider";
import portal from "./new-year.module.css";
import styles from "./seating.module.css";

function guestName(name: string) {
  return name.trim().replace(/^(.+?)\s*\((\p{L})\.?\)$/u, "$2.$1");
}

export default function TableSeat() {
  const { session, profile } = useSession();
  if (!session || !profile?.seatingVisible) return null;

  return <Reveal<TableContent> key={session.token} token={session.token} id="table" title="Миний ширээ">
    {({ number, guests }) => <section className={`${portal.tableHero} ${styles.table}`} aria-label="Миний ширээ">
      {number == null ? <p>Танд ширээ хараахан хуваарилаагүй байна.</p> : <>
        <header>
          <h3>Ширээ <strong>#{number}</strong></h3>
          <span>{guests.length} зочин</span>
        </header>
        <ul>{guests.map(g => <li key={g.name + g.company} data-me={g.me || undefined}>
          <span>{guestName(g.name)}</span>
          {g.me && <b>Та</b>}
          <small>{g.company}</small>
        </li>)}</ul>
      </>}
    </section>}
  </Reveal>;
}
