"use client";

import { useEffect, useState } from "react";
import { ApiError, apiGet } from "@/lib/api";
import styles from "./personal-wrapped.module.css";

// Pin the shared v4 script after removing the share listener.
// The frame has an opaque origin and cannot read portal cookies or storage.
const policy = "default-src 'none'; script-src 'sha256-oby7H/d+xoPVB+HCm/TVamLRajeloxOo8gqR05SB64k='; style-src 'unsafe-inline'; font-src data:; img-src data:; base-uri 'none'; form-action 'none'";
const layout = `
.app {max-width:none; height:100dvh; --h:100dvh}
.hd {padding:12px 16px 0}
.hd .wm,.app .share,.app .sharebtn {display:none}
.rail {overscroll-behavior:contain}
.v .in,.v .q {padding:68px 6% 74px}
.v .in {gap:clamp(4px,1vh,10px)}
.v .yr {font-size:min(48vw,calc((100dvh - 340px) / 1.7),220px)}
.v .qm {font-size:min(65vw,32vh)}
.v .q {gap:clamp(10px,3vh,26px)}
.v .q p {font-size:clamp(22px,min(7vw,5vh),38px)}
.v .wk {margin:auto -6.82%;width:113.64%}
.v .wk li {font-size:clamp(19px,4.3vh,42px);padding:1vh 6%}
.v .wk .me {font-size:clamp(24px,5vh,52px)}
.v .art {max-height:44vh;align-self:center}
.v .ring {width:min(100%,48vh);align-self:center}
.v .ring .num {font-size:min(12vh,72px)}
.v .in:has(> .vinyl),.v .in:has(> .brs) {overflow:clip}
.v .in:has(> .brs) .brs {max-height:110%}
.cover .big {text-wrap:balance}
@media(max-height:540px) {
  .v:not(.cover) .in {zoom:.82;padding-block:74px}
  .v.match .kv div {padding:3px 0}
  .v .film {gap:6px}
  .v .film li {padding-block:25px}
  .v .film li:before,.v .film li:after {height:9px;background:repeating-linear-gradient(90deg,#fff3d4 0 11px,transparent 11px 20px)}
  .v .film li:before {top:8px}
  .v .film li:after {bottom:8px}
  .v .leaf b.d2 {font-size:46px;padding:8px 0}
}
@media(max-height:440px) {
  .v:not(.cover) .in {zoom:.72;padding-block:80px}
  .v .q .qm {font-size:20vh}
}
.v .big,.v .tail,.v .note {max-width:100%;overflow-wrap:anywhere}
.v .yr27 {font-size:min(21vw,12vh)}
.v .note,.v .tail {text-wrap:pretty}
@media(min-width:540px){
  .app .cover .in,.app .q {justify-content:center;padding-left:50%;padding-right:5%}
  .cover .yr,.q .qm {position:absolute;left:5%;top:50%;transform:translateY(-50%);margin:0}
  .app .cover .yr {font-size:min(19vw,39vh)}
  .app .q .qm {font-size:min(38vw,66vh)}
  .cover .big {font-size:clamp(28px,6vw,52px)}
  .cover .note {margin-top:16px}
  .v .art {max-width:460px}
  .v .bub {max-width:100%}
  .v .in:has(> .vinyl) .btm {max-width:65%}
  .v .vinyl {width:36%;right:-4%;top:20%}
  .cover .big {word-break:normal;overflow-wrap:break-word}
  .v .tail,.v .note {max-width:44ch}
}
@media(max-height:610px){
  .v .in,.v .q {padding-top:60px;padding-bottom:60px;gap:4px}
  .v .lead,.v .tail {font-size:15px}
  .v .note,.v .thx {font-size:13px}
  .v .big:not(.num) {font-size:min(var(--fs),6vh)}
  .v .big.num {font-size:min(var(--fs),14vh)}
  .v .art {max-height:32vh}
  .v .yr {font-size:clamp(42px,calc((100dvh - 305px) / 1.7),155px)}
  .v .fin {gap:3px;margin-top:2px}
  .hd {padding-top:7px}
  .dn {bottom:9px}
}
`;

function prepare(html: string) {
  return html.replace("<head>", `<head><meta http-equiv="Content-Security-Policy" content="${policy}">`)
    .replace('shb.addEventListener("click",share);', "")
    .replace("</head>", `<style>${layout}</style></head>`);
}

/** Дэлхий нарыг тойрно: тоймын "нарыг тойрсон аялал" слайдтай холбоотой */
function Orbit() {
  return <svg className={styles.orbit} viewBox="0 0 140 140" aria-hidden="true">
    <circle cx="70" cy="70" r="54" fill="none" stroke="#e8b54a" strokeOpacity=".45" strokeWidth="2" strokeDasharray="3 7" strokeLinecap="round" />
    <g className={styles.sun}>
      <circle cx="70" cy="70" r="30" fill="#e8b54a" opacity=".2" />
      <circle cx="70" cy="70" r="21" fill="#e8b54a" />
    </g>
    <g className={styles.earth}>
      <circle cx="70" cy="16" r="10" fill="#4f8fe0" />
      <path d="M63 12q5-6 10-3-1 5-5 5t-5-2M71 21q3-5 7-3-1 5-5 7z" fill="#6cc08b" />
    </g>
  </svg>;
}

export default function PersonalWrapped({ token }: { token: string }) {
  const [document, setDocument] = useState("");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    apiGet<{ html: string }>("/winter/recap/me", token).then(({ html }) => {
      if (active) setDocument(prepare(html));
    }).catch((reason) => {
      if (active) setError(reason instanceof ApiError && reason.status === 404
        ? "Таны бүртгэлд тохирох тойм олдсонгүй." : "Тоймыг ачаалж чадсангүй.");
    });
    return () => { active = false; };
  }, [token, attempt]);

  if (!document) return <div className={styles.stage}>
    <div className={styles.sign}>
      <svg className={styles.bulbs} aria-hidden="true">
        <rect width="100%" height="100%" rx="19" pathLength="108" />
        <rect className={styles.lit} width="100%" height="100%" rx="19" pathLength="108" />
      </svg>
      {!error && <Orbit />}
      <p role="status">{error || "Таны 2026 оныг эргэн дурсаж байна…"}</p>
      {error && <button type="button" onClick={() => { setError(""); setAttempt(attempt + 1); }}>Дахин оролдох</button>}
    </div>
  </div>;
  return <iframe title="Таны 2026 оны тойм" sandbox="allow-scripts" referrerPolicy="no-referrer"
    srcDoc={document} style={{ display: "block", width: "100%", height: "100%", border: 0 }} />;
}
