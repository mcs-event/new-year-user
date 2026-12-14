"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { API_URL, ApiError, apiGet, apiPost } from "@/lib/api";
import type { AuthProviders, PortalSession } from "@/lib/session";
import { mn } from "@/locales/mn";
import { useCity } from "./CityShell";
import { BigCountdown } from "./Countdown";
import { useSession } from "./SessionProvider";
import { LitTitle } from "./ShowSet";
import styles from "./new-year.module.css";

// Нэвтрэх:
// - Үндсэн: "Microsoft-оор нэвтрэх" → backend /auth/microsoft → Microsoft → backend callback →
//   /login#ms_code=… (нэг удаагийн солих код, JWT биш) → POST /auth/microsoft/exchange → session.
// - Хоёрдогч: апп-ын тусдаа нууц үгтэй бүртгэл (админ г.м.) имэйл + нууц үгээр.
// Нийтэд бүртгүүлэх, нууц үг үүсгэх алхам байхгүй.

type View = "main" | "local";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const rememberKey = "newYearRememberEmail";
/** Microsoft руу явахын өмнөх `?next=` (буцаж ирэхэд сэргээнэ) */
const nextKey = "mcstnLoginNext";

function rememberedEmail() {
  try { return localStorage.getItem(rememberKey) ?? ""; } catch { return ""; }
}

function saveRemembered(email: string | null) {
  try {
    if (email) localStorage.setItem(rememberKey, email);
    else localStorage.removeItem(rememberKey);
  } catch { /* localStorage хаалттай */ }
}

type MsResult = { code: string } | { error: string } | null;
let msResultOnce: MsResult | undefined;
let exchangeOnce: Promise<PortalSession> | null = null;

/** Microsoft-оос буцаж ирсэн #ms_code / #ms_error-ийг нэг удаа уншина (StrictMode-ийн давхар render-т ч) */
function takeMsResult(): MsResult {
  if (msResultOnce !== undefined) return msResultOnce;
  const params = new URLSearchParams(window.location.hash.slice(1));
  const code = params.get("ms_code");
  const error = params.get("ms_error");
  msResultOnce = code ? { code } : error ? { error } : null;
  return msResultOnce;
}

/** Кодыг URL-ээс арилгана (түүх, Referer-т үлдэхгүй), Microsoft руу явахын өмнөх `?next=`-ийг сэргээнэ */
function cleanMsHash() {
  if (!window.location.hash.includes("ms_")) return;
  let next: string | null = null;
  try { next = sessionStorage.getItem(nextKey); sessionStorage.removeItem(nextKey); } catch { /* storage хаалттай */ }
  window.history.replaceState(null, "", next ? `/login?next=${encodeURIComponent(next)}` : "/login");
}

function msErrorText(code: string) {
  return mn.login.msErrors[code] ?? mn.login.msErrors.failed;
}

function MicrosoftLogo() {
  return <svg className={styles.msLogo} viewBox="0 0 21 21" aria-hidden="true">
    <rect x="1" y="1" width="9" height="9" fill="#f25022" />
    <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
    <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
    <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
  </svg>;
}

function apiErrorText(reason: unknown) {
  if (!(reason instanceof ApiError)) return mn.login.offline;
  if (reason.status === 403) return mn.login.wrongDomain;
  // 400 (код, нууц үгийн дүрэм), 401 (буруу нууц үг), 429 (хязгаар), 503 (мэйл)-ийн тайлбарыг сервер өгнө
  if ([400, 401, 429, 503].includes(reason.status) && reason.message) return reason.message;
  return mn.login.failed;
}

export default function LoginForm() {
  const { startSession, restoreError } = useSession();
  const { party } = useCity();
  const [msResult] = useState(takeMsResult);
  const [view, setView] = useState<View>("main");
  const [msEnabled, setMsEnabled] = useState<boolean | null>(null);
  const [email, setEmail] = useState(rememberedEmail);
  const [remember, setRemember] = useState(() => !!rememberedEmail());
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(() => (msResult && "error" in msResult ? msErrorText(msResult.error) : restoreError));
  const [working, setWorking] = useState(false);
  const [finishing, setFinishing] = useState(() => !!msResult && "code" in msResult);
  const [redirecting, setRedirecting] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const firstView = useRef(true);

  // Microsoft идэвхтэй эсэх (тохиргоогүй бол товч идэвхгүй, тайлбартай)
  useEffect(() => {
    let live = true;
    apiGet<AuthProviders>("/auth/providers")
      .then((p) => { if (live) setMsEnabled(!!p.microsoft); })
      .catch(() => { if (live) setMsEnabled(false); });
    return () => { live = false; };
  }, []);

  // Microsoft-оос буцаж ирсэн бол URL-ийг цэвэрлээд солих кодоор session авна (нэг удаа)
  useEffect(() => {
    if (!msResult) return;
    cleanMsHash();
    if (!("code" in msResult)) return;
    exchangeOnce ??= apiPost<PortalSession>("/auth/microsoft/exchange", { code: msResult.code });
    exchangeOnce.then(startSession).catch((reason: unknown) => {
      setError(reason instanceof ApiError ? msErrorText("expired") : mn.login.offline);
      setFinishing(false);
    });
  }, [msResult, startSession]);

  // Алхам солигдоход эхний талбар/товч руу focus
  useEffect(() => {
    if (firstView.current) { firstView.current = false; return; }
    body.current?.querySelector<HTMLElement>("[data-first]")?.focus({ preventScroll: true });
  }, [view]);

  function go(next: View) {
    setView(next); setError(""); setPassword(""); setShowPassword(false);
  }

  function signInMicrosoft() {
    if (!msEnabled || redirecting) return;
    setRedirecting(true); setError("");
    try {
      const next = new URLSearchParams(window.location.search).get("next");
      if (next) sessionStorage.setItem(nextKey, next); else sessionStorage.removeItem(nextKey);
    } catch { /* storage хаалттай */ }
    window.location.assign(`${API_URL}/auth/microsoft`);
  }

  async function signInLocal() {
    if (working) return;
    if (!EMAIL_RE.test(email.trim())) { setError(mn.login.badEmail); return; }
    setWorking(true); setError("");
    try {
      const session = await apiPost<PortalSession>("/auth/login", { email: email.trim(), password });
      await startSession(session);
      saveRemembered(remember ? email.trim().toLowerCase() : null);
    } catch (reason) {
      setError(apiErrorText(reason));
      setPassword("");
      setWorking(false);
    }
  }

  const passwordToggle = <button type="button" className={styles.linkBtn} aria-pressed={showPassword}
    onClick={() => setShowPassword((v) => !v)}>{showPassword ? mn.login.hide : mn.login.show}</button>;
  const backButton = (to: View) => <button type="button" className={`${styles.linkBtn} ${styles.loginBack}`}
    disabled={working} onClick={() => go(to)}>← {mn.login.back}</button>;
  const messages = <>
    {error && <p role="alert" className={styles.error}>{error}</p>}
  </>;
  const emailField = <>
    <label htmlFor="login-email">{mn.login.emailLabel}</label>
    <input id="login-email" data-first type="email" inputMode="email" autoComplete="username"
      autoCapitalize="none" spellCheck={false} placeholder={mn.login.emailPlaceholder} value={email}
      onChange={(e) => { setEmail(e.target.value); setError(""); }} />
  </>;

  return <section className={styles.login} aria-labelledby="login-title"><div className={styles.loginBody} ref={body}>
    <div className={styles.loginHead}>
      <p className={styles.kicker}>{mn.login.kicker}</p>
      <Image className={styles.logo} src="/techpack-logo-white.png" alt="TechPack" width={120} height={46} priority />
    </div>
    <h1 id="login-title" className={styles.loginTitle}><LitTitle size="md" /></h1>
    <p className={styles.countLabel}>{mn.show.countdown}</p>
    <BigCountdown seconds={party} doneText={mn.show.started} label={mn.show.countdown} />

    {view === "main" && <div className={styles.form}>
      <h2 className={styles.loginWelcome}>{mn.login.welcome}</h2>
      <p className={styles.loginNote}>{mn.login.msIntro}</p>
      <button type="button" className={styles.msButton} data-first onClick={signInMicrosoft}
        disabled={!msEnabled || redirecting || finishing} aria-busy={redirecting || finishing || undefined}>
        <MicrosoftLogo />
        {finishing ? mn.login.msFinishing : redirecting ? mn.login.msRedirecting : mn.login.microsoft}
      </button>
      {msEnabled === false && <p className={styles.loginNote}>{mn.login.msOff}</p>}
      {/* Microsoft-ын алдааг товчны дор шууд (утсан дээр картын доод талд нуугдахгүй) */}
      {messages}
      <div className={styles.orDivider}><span>{mn.login.or}</span></div>
      <button type="button" className={styles.secondary} disabled={finishing} onClick={() => go("local")}>
        {mn.login.usePassword}
      </button>
    </div>}

    {view === "local" && <form className={styles.form} noValidate onSubmit={(e) => { e.preventDefault(); void signInLocal(); }}>
      {backButton("main")}
      <p className={styles.loginNote}>{mn.login.localIntro}</p>
      {emailField}
      <label htmlFor="login-password">{mn.login.passwordLabel}</label>
      <div className={styles.passwordField}>
        <input id="login-password" type={showPassword ? "text" : "password"} autoComplete="current-password"
          value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} />
        {passwordToggle}
      </div>
      <label className={styles.remember}>
        <input type="checkbox" checked={remember}
          onChange={(e) => { setRemember(e.target.checked); if (!e.target.checked) saveRemembered(null); }} />
        {mn.login.remember}
      </label>
      <button type="submit" className={styles.primary} disabled={working || !email.trim() || !password}>
        {working ? mn.login.signingIn : mn.login.signIn}
      </button>
    </form>}

    {view !== "main" && messages}
  </div></section>;
}
