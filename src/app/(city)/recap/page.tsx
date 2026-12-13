"use client";

import { useCity } from "@/components/portal/CityShell";
import { recapData } from "@/components/portal/profile";
import { useSession } from "@/components/portal/SessionProvider";
import Wrapped from "@/components/portal/Wrapped";

// 2026 оны тойм (Хүүхдийн ордон): хотын дээр гарах dialog
export default function RecapPage() {
  const { profile } = useSession();
  const { home } = useCity();
  if (!profile) return null;
  const { sample } = recapData(profile);
  return <Wrapped sample={sample} close={() => home("hall")} />;
}
