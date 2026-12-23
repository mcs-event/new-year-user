"use client";

import { useEffect, useRef, useState } from "react";
import { BOARD_SHOW, PRIZE_SHOW, runFireworks } from "@/components/city/fireworks";
import { playFireworks } from "@/components/city/sound";
import { useCity } from "@/components/portal/CityShell";
import styles from "./games.module.css";

/** Lets the curtain open and the 17:00 message appear first */
const DELAY_MS = 900;
/** The dimmed board comes back before the canvas goes (.boardFireworks::before) */
const FADE_MS = 600;

/**
 * A short show over the final board, once per visit: smaller than the city's at 18:00.
 * Prize winners get a few more shells, all in gold. Waits while a pop-up covers the board.
 */
export default function BoardFireworks({ won }: { won: boolean }) {
  const { sound } = useCity();
  const canvas = useRef<HTMLCanvasElement>(null);
  const soundOn = useRef(sound);
  const [done, setDone] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [playing, setPlaying] = useState(false);
  useEffect(() => { soundOn.current = sound; }, [sound]);

  useEffect(() => {
    if (done || !canvas.current) return;
    const show = won ? PRIZE_SHOW : BOARD_SHOW;
    let leaving = 0;
    const stop = runFireworks(canvas.current, show, {
      delay: DELAY_MS,
      blocked: () => !!document.querySelector("dialog:modal"),
      onStart: () => {
        setPlaying(true);
        if (soundOn.current) playFireworks(show.length);
      },
      onEnd: () => {
        setPlaying(false);
        leaving = window.setTimeout(() => setDone(true), FADE_MS);
      },
    });
    return () => { stop(); window.clearTimeout(leaving); };
  }, [done, won]);

  if (done) return null;
  return <div className={styles.boardFireworks} data-on={playing || undefined} aria-hidden="true">
    <canvas ref={canvas} data-fireworks={won ? "gold" : "all"} />
  </div>;
}
