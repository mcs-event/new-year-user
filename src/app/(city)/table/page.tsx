"use client";

import AllTables from "@/components/portal/AllTables";
import { ScreenFrame } from "@/components/portal/CityShell";

// Бүх ширээ: өөрийн ширээ Хөтөч хуудсанд, энд бүх ширээ хайлттайгаар
export default function TablePage() {
  return <ScreenFrame id="blocks">
    <AllTables />
  </ScreenFrame>;
}
