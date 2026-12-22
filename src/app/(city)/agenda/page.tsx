"use client";

import { ScreenFrame } from "@/components/portal/CityShell";
import AgendaProgram from "@/components/portal/AgendaProgram";
import TableSeat from "@/components/portal/TableSeat";

export default function AgendaPage() {
  return <ScreenFrame id="neighbour">
    <TableSeat />
    <AgendaProgram />
  </ScreenFrame>;
}
