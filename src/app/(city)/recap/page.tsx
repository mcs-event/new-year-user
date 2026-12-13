"use client";

import { ScreenFrame } from "@/components/portal/CityShell";
import { ComingSoon } from "@/components/portal/Reveal";
import { featureById } from "@/components/portal/routes";
import { mn } from "@/locales/mn";

// 2026 оны тойм (Хүүхдийн ордон): одоогоор хөшигтэй "Тун удахгүй" (тоолуургүй).
// Нээх үед: `<Wrapped profile={profile} table={table} close={() => home("hall")} />` руу буцаана.
export default function RecapPage() {
  return <ScreenFrame id="hall">
    <ComingSoon title={featureById.hall.title} line={mn.reveal.recapSoon} />
  </ScreenFrame>;
}
