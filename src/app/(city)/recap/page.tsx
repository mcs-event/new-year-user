"use client";

import { ScreenFrame, useCity } from "@/components/portal/CityShell";
import { ComingSoon } from "@/components/portal/Reveal";
import { featureById, isLocked } from "@/components/portal/routes";
import { useSession } from "@/components/portal/SessionProvider";
import SparkWrapped from "@/components/portal/wrapped/SparkWrapped";
import styles from "@/components/portal/new-year.module.css";

// 2026 оны тойм: MCS Wrapped шоу. routes.ts-д hall `soon: true` бол хөшигтэй "Тун удахгүй" (тоолуургүй); `adminEarly` бол админд нээлттэй.
export default function RecapPage() {
  const { home } = useCity();
  const { profile } = useSession();
  const hall = featureById.hall;
  if (isLocked(hall, profile?.admin)) return <ScreenFrame id="hall">
    <ComingSoon title={hall.title} />
  </ScreenFrame>;
  return <ScreenFrame id="hall" fill bare>
    <div className={styles.wrappedPanel}><SparkWrapped onExit={() => home("hall")} /></div>
  </ScreenFrame>;
}
