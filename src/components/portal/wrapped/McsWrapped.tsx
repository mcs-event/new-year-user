"use client";

import { useEffect, useRef } from "react";
import { wrappedData } from "./data";
import { mount } from "./showEngine";
import "./wrapped.css";

/** MCS Wrapped 2026: босоо гүйлгэдэг шоу (маркетингийн модуль). Контент нь data.ts-д. */
export default function McsWrapped({ onExit }: { onExit?: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const exit = useRef(onExit);
  useEffect(() => { exit.current = onExit; }, [onExit]);

  useEffect(() => {
    if (!host.current) return;
    const show = mount(host.current, { data: wrappedData, onExit: () => exit.current?.() });
    return () => show.destroy();
  }, []);

  return <div ref={host} style={{ height: "100%" }} />;
}
