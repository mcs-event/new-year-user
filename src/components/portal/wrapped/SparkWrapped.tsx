"use client";

import { useEffect, useRef } from "react";
import { firstNameOf, tenure } from "../profile";
import type { Profile, WrapUp } from "../SessionProvider";

/** Шоуны төгсгөлийн "Нууц зочин": нэвтэрсэн хэрэглэгч. Байхгүй талбарын слайд шоунд гарахгүй. */
export type SparkGuest = {
  name: string;
  firstName: string;
  company: string;
  department?: string;
  position?: string;
  table?: number | null;
  hiredOn?: string;
  tenure?: string;
  highlights?: string[];
  wrapUps?: WrapUp[];
};

/** Зөвхөн профайлд байгаа бодит өгөгдөл (жишээ өгөгдлөөр нөхөхгүй) */
export function sparkGuest(profile: Profile, table: number | null): SparkGuest {
  const { name, company, department, position, hiredOn, highlights, wrapUps } = profile;
  return {
    name, company, department, position, table,
    firstName: firstNameOf(name),
    hiredOn: hiredOn ?? undefined,
    tenure: hiredOn ? tenure(hiredOn) : undefined,
    highlights, wrapUps,
  };
}

/**
 * MCS Wrapped 2026 · "The Spark": public/recap/spark-wrapped.html-ийг iframe-ээр харуулна (бүх контент тэр файлд).
 * `view="show"`: компаниудын шоу. `view="me"`: хувийн тойм (нууц зочин) — iframe `boot` гэж мэдэгдэхэд `guest`-ийг илгээнэ.
 */
export default function SparkWrapped({ view = "show", guest, onExit }: {
  view?: "show" | "me";
  guest?: SparkGuest | null;
  onExit?: () => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const exit = useRef(onExit);
  const guestRef = useRef(guest);
  useEffect(() => { exit.current = onExit; }, [onExit]);
  useEffect(() => { guestRef.current = guest; }, [guest]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const target = frame.current?.contentWindow;
      if (!target || event.source !== target || event.origin !== window.location.origin) return;
      const data = event.data as { source?: string; type?: string } | null;
      if (data?.source !== "mcs-spark") return;
      if (data.type === "boot") target.postMessage({ type: "guest", guest: guestRef.current ?? null }, window.location.origin);
      if (data.type === "exit") exit.current?.();
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return <iframe ref={frame} src={view === "me" ? "/recap/spark-wrapped.html?view=me" : "/recap/spark-wrapped.html"}
    title={view === "me" ? "Таны 2026 оны тойм" : "MCS Wrapped 2026"}
    style={{ border: 0, width: "100%", height: "100%", display: "block" }} />;
}
