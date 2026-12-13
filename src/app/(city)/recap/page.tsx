"use client";

import { useCity } from "@/components/portal/CityShell";
import { useSession } from "@/components/portal/SessionProvider";
import Wrapped from "@/components/portal/Wrapped";

// 2026 оны тойм (Хүүхдийн ордон): хотын дээр гарах dialog
export default function RecapPage() {
  const { profile, table } = useSession();
  const { home } = useCity();
  if (!profile) return null;
  return <Wrapped profile={profile} table={table} close={() => home("hall")} />;
}
