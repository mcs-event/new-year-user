"use client";

import { useEffect, useRef, useState } from "react";
import { CityEngine, type BuildingId, type CityPick } from "./cityEngine";
import CityFallback from "./CityFallback";

type Props = {
  selected: CityPick | null;
  night: boolean;
  midnightKey: number;
  interactive: boolean;
  showStart: number;
  newYear: number;
  labels: Record<BuildingId, string>;
  onSelect: (id: CityPick | null) => void;
  className?: string;
};

// next/dynamic (ssr: false)-оор ачаална — зөвхөн browser-т ажиллана
export default function CityScene({ selected, night, midnightKey, interactive, showStart, newYear, labels, onSelect, className }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const engine = useRef<CityEngine | null>(null);
  const select = useRef(onSelect);
  const latest = useRef({ night, selected, interactive });
  const [supported, setSupported] = useState(() => CityEngine.supported());

  useEffect(() => { select.current = onSelect; }, [onSelect]);
  useEffect(() => { latest.current = { night, selected, interactive }; }, [night, selected, interactive]);

  useEffect(() => {
    if (!supported || !host.current) return;
    let e: CityEngine;
    try {
      e = new CityEngine(host.current, { showStart, newYear, onSelect: (id) => select.current(id) });
    } catch {
      queueMicrotask(() => setSupported(false));
      return;
    }
    // Шинээр үүссэн engine одоогийн төлөвийг авна
    e.setNight(latest.current.night);
    e.focus(latest.current.selected);
    e.setInteractive(latest.current.interactive);
    engine.current = e;
    return () => { e.dispose(); engine.current = null; };
  }, [supported, showStart, newYear]);

  useEffect(() => { engine.current?.setNight(night); }, [night, supported]);
  useEffect(() => { engine.current?.focus(selected); }, [selected, supported]);
  useEffect(() => { engine.current?.setInteractive(interactive); }, [interactive, supported]);
  const overlay = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!midnightKey) return;
    const small = window.matchMedia("(max-width: 899px), (max-height: 550px)").matches;
    engine.current?.midnight(!small);
    if (supported && !small) return;
    const canvas = overlay.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = 0;
    function draw(now: number) {
      if (!canvas || !ctx) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      const radius = Math.min(w * 0.2, h * 0.22, 105);
      for (let n = 0; n < 10; n++) {
        const t = reduced ? (n < 3 ? 0.55 : -1) : (now - start) / 1000 - n * 0.34;
        if (t < 0 || t > 1.6) continue;
        const x = w * (0.24 + ((n * 7) % 11) * 0.052);
        const y = h * (0.28 + ((n * 3) % 5) * 0.07);
        ctx.fillStyle = ["#ffcf60", "#8bfff6", "#ff85b4", "#fff4cc"][n % 4];
        ctx.globalAlpha = Math.min(1, (1.6 - t) * 1.3);
        for (let i = 0; i < 48; i++) {
          const a = i * Math.PI / 24 + n;
          const r = radius * (1 - Math.exp(-3 * t)) * (i % 2 ? 1 : 0.6);
          ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r + radius * 0.32 * t * t), 4, 4);
        }
      }
      if (!reduced && now - start < 4800) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [midnightKey, supported]);

  return <>
    {supported ? <div ref={host} className={className} aria-hidden="true" />
      : <CityFallback className={className} selected={selected} night={night} labels={labels} onSelect={interactive ? onSelect : undefined} />}
    {!!midnightKey && <canvas ref={overlay} aria-hidden="true" style={{
      position: "absolute", pointerEvents: "none", zIndex: 10, top: "calc(var(--safe-top) + 48px)",
      left: 0, width: "100%", height: "calc(100% - var(--safe-top) - 48px - var(--tabs-h) - 40px)",
    }} />}
  </>;
}
