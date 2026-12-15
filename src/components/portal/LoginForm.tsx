"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { ApiError, apiPost } from "@/lib/api";
import type { EmailCheck, PortalSession } from "@/lib/session";
import { mn } from "@/locales/mn";
import { useCity } from "./CityShell";
import { BigCountdown } from "./Countdown";
import { useSession } from "./SessionProvider";
import show from "./show.module.css";
import styles from "./new-year.module.css";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Имэйл → "Үргэлжлүүлэх" → нууц үгтэй бол нууц үгээрээ нэвтэрнэ. Шинэ хэрэглэгч бол шууд
// шинэ нууц үг (давтаж) үүсгээд нэвтэрнэ. "Нууц үгээ мартсан уу?" — админд хүсэлт очно,
// админ шинэ нууц үг тавьж өгнө (/admin).
// Амжилттай бол CityShell `?next=` (эсвэл нүүр) руу шилжүүлнэ.

/** Нууц үгийн алхам: `login` — нууц үгээр, `register` — шинэ нууц үг үүсгэх */
type Step = "login" | "register";

// "Имэйл сануулах": зөвхөн имэйлийг энэ төхөөрөмжийн localStorage-д хадгална (нууц үгийг хэзээ ч үгүй).
// Амжилттай нэвтэрсний дараа л хадгална; гарахад (logout) устахгүй.
const rememberKey = "newYearRememberEmail";

function rememberedEmail() {
  try { return localStorage.getItem(rememberKey) ?? ""; } catch { return ""; }
}

function saveRemembered(email: string | null) {
  try {
    if (email) localStorage.setItem(rememberKey, email);
    else localStorage.removeItem(rememberKey);
  } catch { /* localStorage хаалттай */ }
}

// Имэйлээр нэвтрэх товчны дугтуйн тэмдэг
function MailMark() {
  return <svg className={styles.mailMark} viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="5.5" width="18" height="13" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
    <path d="M4 7.5 12 13l8-5.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
  </svg>;
}

function loginError(reason: unknown) {
  if (!(reason instanceof ApiError)) return mn.login.offline;
  if (reason.status === 403) return mn.login.wrongDomain;
  // 400 (нууц үгийн дүрэм), 401 (буруу нууц үг), 409 (аль хэдийн нууц үгтэй), 429 (түр түгжигдсэн)-ийн
  // тайлбарыг сервер өгнө
  if ([400, 401, 409, 429].includes(reason.status) && reason.message) return reason.message;
  return mn.login.failed;
}

export default function LoginForm() {
  const { startSession, restoreError } = useSession();
  const { party } = useCity();
  // LoginForm зөвхөн browser дээр (session шалгасны дараа) render болдог тул localStorage-ийг шууд уншина
  const [email, setEmail] = useState(rememberedEmail);
  const [remember, setRemember] = useState(() => !!rememberedEmail());
  const [step, setStep] = useState<Step | null>(null);
  // "Харуулах" үед талбар type="text" болдог: утас эхний үсгийг томруулж, автозасвар хийхгүйн тулд
  // нууц үгийн талбаруудад autoCapitalize/autoCorrect/spellCheck унтраалттай
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const emailInput = useRef<HTMLInputElement>(null);
  const passwordInput = useRef<HTMLInputElement>(null);
  const steps = useRef<HTMLDivElement>(null);
  const emailStep = useRef<HTMLDivElement>(null);
  const passwordStep = useRef<HTMLDivElement>(null);
  const focusEmail = useRef(false);
  const [error, setError] = useState(restoreError);
  /** Амжилттай мэдэгдэл (жишээ нь нууц үг сэргээх хүсэлт илгээгдсэн) */
  const [notice, setNotice] = useState("");
  const [working, setWorking] = useState(false);
  const [sending, setSending] = useState(false);

  useLayoutEffect(() => {
    const viewport = steps.current;
    const activeStep = step ? passwordStep.current : emailStep.current;
    if (!viewport || !activeStep) return;

    // Keep the previous pixel height as the transition's starting point.
    const updateHeight = () => {
      viewport.style.height = `${activeStep.getBoundingClientRect().height}px`;
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(activeStep);
    return () => observer.disconnect();
  }, [step]);

  useEffect(() => {
    if (step) {
      passwordInput.current?.focus({ preventScroll: true });
    } else if (focusEmail.current) {
      emailInput.current?.focus({ preventScroll: true });
      focusEmail.current = false;
    }
  }, [step]);

  // Имэйлийг бичиж дуусмагц (350ms) /auth/check-ийг урьдчилан асууна — "Үргэлжлүүлэх" дарахад
  // хариу бэлэн байж нууц үгийн талбар шууд гарна. Нэг имэйлд нэг л хүсэлт.
  const checks = useRef(new Map<string, Promise<EmailCheck>>());
  const askCheck = (address: string) => {
    let pending = checks.current.get(address);
    if (!pending) {
      pending = apiPost<EmailCheck>("/auth/check", { email: address });
      // Алдаатай хариуг хадгалахгүй — дахин дарахад шинээр асууна
      pending.catch(() => checks.current.delete(address));
      checks.current.set(address, pending);
    }
    return pending;
  };
  useEffect(() => {
    const address = email.trim();
    if (step || !EMAIL_RE.test(address)) return;
    const id = window.setTimeout(() => { void askCheck(address).catch(() => { /* дарахад алдааг харуулна */ }); }, 350);
    return () => window.clearTimeout(id);
  }, [email, step]);

  /** Алхам 1: имэйл нууц үгтэй юу (нэвтэрнэ) эсвэл шинэ үү (нууц үг үүсгэнэ) */
  async function checkEmail() {
    if (working) return;
    if (!EMAIL_RE.test(email.trim())) { setError(mn.login.badEmail); return; }
    setWorking(true); setError("");
    try {
      const { next } = await askCheck(email.trim());
      setStep(next); setPassword(""); setConfirm("");
    } catch (reason) { setError(loginError(reason)); }
    finally { setWorking(false); }
  }

  /** "Нууц үгээ мартсан уу?" — админд хүсэлт илгээнэ; админ шинэ нууц үгийг тавьж өгнө */
  async function requestReset() {
    if (sending) return;
    setSending(true); setError(""); setNotice("");
    try {
      await apiPost<{ ok: true }>("/auth/reset-request", { email: email.trim() });
      setNotice(mn.login.resetSent);
    } catch (reason) { setError(loginError(reason)); }
    finally { setSending(false); }
  }

  // maxLength ашиглахгүй: 8-аас илүүг чимээгүй тасдаж, хүн бүтэн нууц үгээ бичсэн гэж бодоод
  // дараа нь нэвтрэхдээ "буруу" авдаг байсан. Оронд нь submit дээр 4–8 гэсэн алдаа харуулна.
  /** Алхам 2: нууц үгээрээ нэвтэрнэ, эсвэл шинэ нууц үг үүсгээд нэвтэрнэ — JWT session эхэлнэ */
  async function submitPassword() {
    if (working || sending || !step) return;
    if (step === "register") {
      if (password.length < 4 || password.length > 8) { setError(mn.login.tooShort); return; }
      if (password !== confirm) { setError(mn.login.mismatch); return; }
    }
    setWorking(true); setError(""); setNotice("");
    try {
      const session = step === "register"
        ? await apiPost<PortalSession>("/auth/register", { email: email.trim(), password })
        : await apiPost<PortalSession>("/auth/login", { email: email.trim(), password });
      await startSession(session);
      saveRemembered(remember ? email.trim().toLowerCase() : null);
    } catch (reason) {
      setError(loginError(reason));
      setPassword(""); setConfirm(""); passwordInput.current?.focus();
      setWorking(false);
    }
  }

  function changeEmail() {
    focusEmail.current = true;
    setStep(null); setPassword(""); setConfirm(""); setShowPassword(false); setError(""); setNotice("");
  }

  const coding = step === "register";
  const submitLabel = sending ? mn.login.sending
    : step
      ? working ? mn.login.signingIn : coding ? mn.login.create : mn.login.signIn
      : working ? mn.login.checking : mn.login.next;

  return <section className={styles.login} aria-labelledby="login-title"><div className={styles.loginBody}>
    <p className={styles.kicker}>{mn.login.kicker}</p>
    <h1 id="login-title" className={`${show.lit} ${styles.loginTitle}`}>
      <span className={styles.loginSeason}>Season 5</span>
      <Image src="/show-title-white.png" alt="MCSTech Night Show"
        width={2400} height={254} sizes="(max-width: 476px) 80vw, 380px" priority />
      <span className={styles.presenter}>
        <Image src="/show-presenter-white.png" alt="Presented by" width={3572} height={692} sizes="94px" priority />
        <Image src="/techpack-logo-white.png" alt="TechPack" width={1600} height={608} sizes="100px" priority />
      </span>
    </h1>
    <p className={styles.countLabel}>{mn.show.countdown}</p>
    <BigCountdown seconds={party} doneText={mn.show.started} label={mn.show.countdown} />
    <form className={styles.form} noValidate
      onSubmit={(e) => { e.preventDefault(); void (step ? submitPassword() : checkEmail()); }}>
      <div ref={steps} className={styles.loginSteps} data-password={!!step}>
        <div ref={emailStep} className={styles.emailStep} inert={!!step}>
          <label htmlFor="login-email">{mn.login.emailLabel}</label>
          <input id="login-email" ref={emailInput} type="email" inputMode="email" autoComplete="username"
            autoCapitalize="none" spellCheck={false} placeholder={mn.login.emailPlaceholder} value={email}
            onChange={(e) => { setEmail(e.target.value); setError(""); }} />
        </div>
        <div ref={passwordStep} className={styles.passwordStep} inert={!step}>
          {/* Аль бүртгэлээр нэвтэрч байгаа нь харагдана; дарж имэйлээ солино */}
          <div className={styles.emailChip}>
            <MailMark />
            <span>{email.trim()}</span>
            <button type="button" className={styles.linkBtn} aria-label={mn.login.changeEmail} disabled={working} onClick={changeEmail}>{mn.login.changeEmailShort}</button>
          </div>
          <label htmlFor="login-password">{coding ? mn.login.newPasswordLabel : mn.login.passwordLabel}</label>
          <div className={styles.passwordField}>
            <input id="login-password" ref={passwordInput} type={showPassword ? "text" : "password"}
              autoComplete={coding ? "new-password" : "current-password"} value={password}
              autoCapitalize="none" autoCorrect="off" spellCheck={false}
              onChange={(e) => { setPassword(e.target.value); setError(""); }} />
            <button type="button" className={styles.linkBtn} aria-pressed={showPassword}
              onClick={() => setShowPassword((v) => !v)}>{showPassword ? mn.login.hide : mn.login.show}</button>
          </div>
          {coding ? <>
            <label htmlFor="login-confirm">{mn.login.confirmLabel}</label>
            <input id="login-confirm" type={showPassword ? "text" : "password"} autoComplete="new-password" value={confirm}
              autoCapitalize="none" autoCorrect="off" spellCheck={false}
              onChange={(e) => { setConfirm(e.target.value); setError(""); }} />
            <p className={styles.loginNote}>{mn.login.newUser}</p>
          </> : null}
        </div>
      </div>
      <label className={styles.remember}>
        <input type="checkbox" checked={remember}
          onChange={(e) => { setRemember(e.target.checked); if (!e.target.checked) saveRemembered(null); }} />
        {mn.login.remember}
      </label>
      <button type="submit" className={styles.primary}
        disabled={working || sending || (step ? !password || (coding && !confirm) : !email.trim())}>
        {!step && <MailMark />}{submitLabel}
      </button>
      {step === "login" && <button type="button" className={`${styles.linkBtn} ${styles.forgotLink}`} disabled={working || sending}
        onClick={() => void requestReset()}>{mn.login.forgot}</button>}
      {error && <p role="alert" className={styles.error}>{error}</p>}
      {notice && <p role="status" className={styles.loginNote}>{notice}</p>}
    </form>
  </div></section>;
}
