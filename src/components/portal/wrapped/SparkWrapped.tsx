"use client";

import { useEffect, useRef } from "react";

/** MCS Wrapped 2026 · "The Spark": public/recap/spark-wrapped.html-ийг iframe-ээр харуулна (бүх контент тэр файлд). */
export default function SparkWrapped({ onExit }: { onExit?: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const exit = useRef(onExit);
  useEffect(() => { exit.current = onExit; }, [onExit]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.source !== frame.current?.contentWindow) return;
      const data = event.data as { source?: string; type?: string } | null;
      if (data?.source === "mcs-spark" && data.type === "exit") exit.current?.();
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return <iframe ref={frame} src="/recap/spark-wrapped.html" title="MCS Wrapped 2026"
    style={{ border: 0, width: "100%", height: "100%", display: "block" }} />;
}
