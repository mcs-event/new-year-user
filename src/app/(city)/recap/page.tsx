"use client";

import { ScreenFrame, useCity } from "@/components/portal/CityShell";
import { ComingSoon } from "@/components/portal/Reveal";
import { featureById } from "@/components/portal/routes";
import McsWrapped from "@/components/portal/wrapped/McsWrapped";
import styles from "@/components/portal/new-year.module.css";

// 2026 оны тойм: MCS Wrapped шоу. routes.ts-д hall `soon: true` бол хөшигтэй "Тун удахгүй" (тоолуургүй).
export default function RecapPage() {
  const { home } = useCity();
  const hall = featureById.hall;
  if (hall.soon) return <ScreenFrame id="hall">
    <ComingSoon title={hall.title} />
  </ScreenFrame>;
  return <ScreenFrame id="hall" fill>
    <div className={styles.wrappedPanel}><McsWrapped onExit={() => home("hall")} /></div>
  </ScreenFrame>;
}
