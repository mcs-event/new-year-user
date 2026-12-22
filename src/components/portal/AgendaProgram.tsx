"use client";

import { Sample } from "@/components/portal/profile";
import Reveal from "@/components/portal/Reveal";
import { featureById } from "@/components/portal/routes";
import { useSession } from "@/components/portal/SessionProvider";
import type { AgendaContent } from "@/lib/games";
import styles from "@/components/portal/midnight.module.css";

export default function AgendaProgram() {
  const { session, profile } = useSession();
  if (!session) return null;
  return <Reveal<AgendaContent> token={session.token} id="agenda" title={featureById.neighbour.title}
    placeholder={<section className={styles.loading} aria-label="Хөтөлбөр ачаалж байна" aria-busy="true" />}>
    {({ program, sample }) => sample && !profile?.admin ? null : <section className={styles.card}>
      <header><h3>Хөтөлбөр</h3>{sample && <Sample />}</header>
      <ol className={styles.timeline}>
        {program.map(({ time, title }) => <li key={time}>
          <time>{time}</time><span>{title}</span>
        </li>)}
      </ol>
    </section>}
  </Reveal>;
}
