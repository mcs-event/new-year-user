"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ScreenFrame, useCity } from "@/components/portal/CityShell";
import { ComingSoon } from "@/components/portal/Reveal";
import { featureById, isLocked } from "@/components/portal/routes";
import { useSession } from "@/components/portal/SessionProvider";
import PersonalWrapped from "@/components/portal/wrapped/PersonalWrapped";
import SparkWrapped from "@/components/portal/wrapped/SparkWrapped";
import styles from "@/components/portal/new-year.module.css";

type RecapTab = "me" | "show";
const TABS: { id: RecapTab; label: string }[] = [
  { id: "me", label: "Таны тойм" },
  { id: "show", label: "Компаниуд" },
];

// 2026 оны тойм: хоёр таб — "Таны тойм" (хувийн тойм) ба "Компаниуд" (MCS Wrapped шоу).
// Нээгдсэн таб нуугдсан ч mount хэвээр (шоуны байрлал алдагдахгүй).
// routes.ts-д hall `soon: true` бол хөшигтэй "Тун удахгүй" (тоолуургүй); `adminEarly` бол админд нээлттэй.
export default function RecapPage() {
  const { home } = useCity();
  const { profile, session } = useSession();
  const [tab, setTab] = useState<RecapTab>("me");
  const [opened, setOpened] = useState<RecapTab[]>(["me"]);
  const refs = useRef<Record<RecapTab, HTMLButtonElement | null>>({ me: null, show: null });
  const hall = featureById.hall;
  if (isLocked(hall, profile?.admin)) return <ScreenFrame id="hall">
    <ComingSoon title={hall.title} />
  </ScreenFrame>;

  function select(next: RecapTab) {
    setTab(next);
    setOpened((list) => list.includes(next) ? list : [...list, next]);
  }

  // ←/→ товчоор табууд хооронд (WAI-ARIA tabs pattern)
  function onKey(event: KeyboardEvent) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const index = TABS.findIndex((t) => t.id === tab);
    const next = TABS[(index + step + TABS.length) % TABS.length].id;
    select(next);
    refs.current[next]?.focus();
  }

  return <ScreenFrame id="hall" fill bare>
    <div className={styles.recapView}>
      <div className={styles.recapTabs} role="tablist" aria-label="2026 оны тойм" onKeyDown={onKey}>
        {TABS.map(({ id, label }) => <button key={id} ref={(el) => { refs.current[id] = el; }} type="button" role="tab"
          id={`recap-tab-${id}`} aria-selected={tab === id} aria-controls={`recap-panel-${id}`} tabIndex={tab === id ? 0 : -1}
          onClick={() => select(id)}>
          {label}
        </button>)}
      </div>
      {TABS.filter(({ id }) => opened.includes(id)).map(({ id }) => <div key={id} role="tabpanel" id={`recap-panel-${id}`}
        aria-labelledby={`recap-tab-${id}`} hidden={tab !== id} className={styles.wrappedPanel}>
        {id === "show" ? <SparkWrapped onExit={() => home("hall")} />
          : profile?.admin && session
            ? <PersonalWrapped key={session.token} token={session.token} />
            : <ComingSoon title="Таны тойм" />}
      </div>)}
    </div>
  </ScreenFrame>;
}
