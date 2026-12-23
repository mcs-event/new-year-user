"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import type { BuildingId, CityPick } from "@/components/city/cityEngine";
import MenuIcon from "@/components/city/MenuIcon";
import PixelIcon from "@/components/city/PixelIcon";
import { CITY_SHOW, CITY_SHOW_MS } from "@/components/city/fireworks";
import { playFireworks } from "@/components/city/sound";
import { setMusic } from "@/components/city/music";
import DevPanel from "@/components/games/DevPanel";
import FinalMessage from "@/components/games/FinalMessage";
import { isCompany, towerSigns } from "@/config/companies";
import { mn } from "@/locales/mn";
import { newYear, pad, showStart, splitTime, useCountdown } from "./Countdown";
import { featureById, featureForPath, isLocked, labels, officeUrl, safeNext, snowPaths, tabFeatures } from "./routes";
import { useSession } from "./SessionProvider";
import { Curtain, LitTitle, StageFrame, Sweep, type CurtainPhase } from "./ShowSet";
import Snow from "./Snow";
import styles from "./new-year.module.css";

// Хотын бүрхүүл: (city) route group-ийн layout. Route солигдоход хот, тоолол, хөшиг,
// табууд хэвээр үлдэж, зөвхөн доторх хуудас (children) солигдоно.

const CityScene = dynamic(() => import("@/components/city/CityScene"), {
  ssr: false,
  loading: () => <div className={styles.cityLoading} />,
});

/** The sound button's last setting on this phone (default off) */
const SOUND_KEY = "mcstnSound";

// Хөшиг: хаагдана → (хаагдсан үед) route солино → шинэ хуудас render болж зурагдтал хүлээнэ → нээгдэнэ
const CLOSE_MS = 280;
const OPEN_MS = 320;
/** Route хэзээ ч ирэхгүй бол (алдаа, redirect) хөшиг гацахгүй */
const MAX_WAIT_MS = 8000;
const mobileSheetQuery = "(max-width: 899px)";

type CityValue = {
  /** Хотод тодорсон барилга: route-ийн барилга, нүүрэн дээр хэрэглэгчийн сонгосон (эсвэл компанийн самбар) */
  selected: CityPick | null;
  select: (id: CityPick | null) => void;
  sheetCollapsed: boolean;
  closeSheet: () => void;
  restoreSheet: () => void;
  /** Хөшиг хааж байгаад өөр route руу шилжинэ */
  go: (path: string) => void;
  /** Барилгын сегментийг нээнэ (тухайн барилгын route) */
  open: (id: BuildingId) => void;
  /** Хот (нүүр) руу буцна; `id` өгвөл тэр барилгын карт нээлттэй үлдэнэ */
  home: (id?: BuildingId | null) => void;
  startMidnight: () => void;
  /** Дээд мөрний дууны товч (анхдагчаар унтраалттай) */
  sound: boolean;
  /** Шинэ он хүртэлх секунд */
  seconds: number | null;
  /** Шоу эхлэх хүртэлх секунд */
  party: number | null;
  onAir: boolean;
  /** 0 → 1: шөнө дунд ойртох тусам LED самбар бүдгэрнэ */
  dusk: number;
};

const CityContext = createContext<CityValue | null>(null);

export function useCity() {
  const value = useContext(CityContext);
  if (!value) throw new Error("useCity must be used inside <CityShell>");
  return value;
}

function chipText(seconds: number | null) {
  if (seconds === null) return <span>––:––</span>;
  if (seconds === 0) return <span>{mn.show.started}</span>;
  const [d, h, m, s] = splitTime(seconds);
  // Нарийн дэлгэцэнд секундыг нууна — 360px-д багтана
  return <span>{d}d {pad(h)}:{pad(m)}<span className={styles.chipSec}>:{pad(s)}</span></span>;
}

const underPath = (pathname: string, path: string) => pathname === path || pathname.startsWith(`${path}/`);

export default function CityShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { session, profile, ready, preview, logout } = useSession();
  const [picked, setPicked] = useState<CityPick | null>("tower");
  const [collapsedSheets, setCollapsedSheets] = useState<Partial<Record<CityPick | "home", boolean>>>({});
  // Шоу шөнө болдог тул анхнаасаа шөнийн горим
  const [night, setNight] = useState(true);
  const [sound, setSound] = useState(false);
  const [midnightKey, setMidnightKey] = useState(0);
  const [curtain, setCurtain] = useState<{ key: number; phase: CurtainPhase } | null>({ key: 0, phase: "wait" });
  const curtainTimer = useRef(0);
  /** Хүлээж буй route (pathname); тэр нь render болмогц хөшиг нээгдэнэ */
  const pending = useRef<string | null>(null);
  const soundRef = useRef(sound);
  const pathRef = useRef(pathname);
  // Гарах үед /login руу шилжих хүртэл "нэвтрээгүй" redirect-ийг (`?next=`-тэй) алгасна
  const leaving = useRef(false);
  useEffect(() => { soundRef.current = sound; pathRef.current = pathname; });
  // Sound and the Christmas music: off by default, remembered on this phone
  const soundLoaded = useRef(false);
  useEffect(() => {
    const id = window.setTimeout(() => {
      soundLoaded.current = true;
      try { if (localStorage.getItem(SOUND_KEY) === "1") setSound(true); } catch { /* private mode */ }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);
  useEffect(() => {
    if (!soundLoaded.current) return;
    try { localStorage.setItem(SOUND_KEY, sound ? "1" : "0"); } catch { /* private mode */ }
    setMusic(sound);
  }, [sound]);

  const isLogin = pathname === "/login";
  const isHome = pathname === "/";
  const inGame = pathname.startsWith("/games/") && pathname !== "/games/leaderboard";
  // Сегментийн route дээр тэр барилга тодорно; нүүрэн дээр хэрэглэгчийн сонголт
  const route = featureForPath(pathname);
  const restricted = !profile?.seatingVisible && route === "blocks";
  const selection = route ?? (isHome ? picked : null);
  const selected = selection === "blocks" && !profile?.seatingVisible ? null : selection;
  const sheetId = selected ?? "home";
  const sheetCollapsed = collapsedSheets[sheetId] === true ||
    (isHome && sheetId === "tower" && midnightKey > 0);

  // Нэвтрэлт: нэвтрээгүй бол /login, нэвтэрсэн бол /login-оос гарна.
  // Админ ч гэсэн хот руу орно; /admin-д доод цэсний "Админ" табаар очно.
  useEffect(() => {
    if (!ready) return;
    if (isLogin) leaving.current = false;
    if (profile && restricted) router.replace("/");
    else if (profile && isLogin) {
      router.replace(safeNext(new URLSearchParams(window.location.search).get("next")) ?? featureById.tower.path);
    } else if (!profile && !isLogin && !leaving.current) {
      const here = `${window.location.pathname}${window.location.search}`;
      router.replace(here === "/" ? "/login" : `/login?next=${encodeURIComponent(here)}`);
    }
  }, [ready, profile, isLogin, router, restricted]);

  const curtainAfter = useCallback((ms: number, next: () => void) => {
    window.clearTimeout(curtainTimer.current);
    curtainTimer.current = window.setTimeout(next, ms);
  }, []);

  const openCurtain = useCallback(() => {
    pending.current = null;
    setCurtain((c) => c && { ...c, phase: "open" });
    curtainAfter(OPEN_MS, () => setCurtain(null));
  }, [curtainAfter]);

  const go = useCallback((path: string) => {
    const to = path.split(/[?#]/)[0];
    // Хаагдаж/хүлээж байгаа хөшгийг дахин эхлүүлэхгүй, зөвхөн очих газрыг солино
    setCurtain((c) => (c && c.phase !== "open" ? c : { key: (c?.key ?? 0) + 1, phase: "close" }));
    curtainAfter(CLOSE_MS, () => {
      if (to === pathRef.current) { openCurtain(); return; }
      pending.current = to;
      setCurtain((c) => c && { ...c, phase: "wait" });
      router.push(path);
      curtainAfter(MAX_WAIT_MS, openCurtain);
    });
  }, [curtainAfter, openCurtain, router]);

  // Шинэ route-ийн хуудас DOM-д орсны дараа 2 frame хүлээж (зурагдсан байх), хөшгийг нээнэ
  useEffect(() => {
    if (pending.current !== pathname) return;
    let second = 0;
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(openCurtain); });
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
  }, [pathname, openCurtain]);

  useEffect(() => () => window.clearTimeout(curtainTimer.current), []);
  const open = useCallback((id: BuildingId) => { setPicked(id); go(featureById[id].path); }, [go]);
  // Хот дээр Central Park Tower (ханан дээрх логог оролцуулан) дарвал шууд virtual office руу
  const pickInCity = useCallback((id: CityPick | null) => {
    const onTower = id === "tower" || (isCompany(id) && towerSigns.includes(id));
    if (onTower && profile) { window.location.href = officeUrl(profile.name); return; }
    setPicked(id);
  }, [profile]);
  const home = useCallback((id: BuildingId | null = null) => { setPicked(id); go("/"); }, [go]);

  useEffect(() => {
    const mobile = window.matchMedia(mobileSheetQuery);
    function restoreOnDesktop() {
      if (!mobile.matches) setCollapsedSheets({});
    }
    mobile.addEventListener("change", restoreOnDesktop);
    return () => mobile.removeEventListener("change", restoreOnDesktop);
  }, []);

  function closeSheet() {
    // Компьютер дээр барилгын картыг хаахад мэндчилгээ гарна; мэндчилгээг хаахад хураагдана
    if (selected && !window.matchMedia(mobileSheetQuery).matches) {
      setPicked(null);
    } else {
      setCollapsedSheets((sheets) => ({ ...sheets, [sheetId]: true }));
    }
  }

  function restoreSheet() {
    setMidnightKey(0);
    setCollapsedSheets((sheets) => ({ ...sheets, [sheetId]: false }));
  }

  const playing = useRef(false);
  const startMidnight = useCallback(() => {
    playing.current = false;
    setNight(true); setPicked("tower");
    setMidnightKey((k) => k + 1);
    if (pathRef.current !== "/" && pathRef.current !== "/login") router.push("/");
    if (soundRef.current) playFireworks(CITY_SHOW.length);
  }, [router]);
  // Start only once the city is visible, even on a slow route change.
  useEffect(() => {
    if (!midnightKey || (!isHome && !playing.current)) return;
    playing.current = isHome;
    const timer = window.setTimeout(() => setMidnightKey(0), isHome ? CITY_SHOW_MS : 0);
    return () => window.clearTimeout(timer);
  }, [isHome, midnightKey]);
  const seconds = useCountdown(newYear, startMidnight);
  const party = useCountdown(showStart);
  const dusk = seconds === null ? 0 : Math.min(1, Math.max(0, 1 - seconds / (6 * 3600)));
  const onAir = seconds !== null && seconds > 0 && seconds < 86400;

  function tabClick(id: BuildingId) {
    // Нүүрэн дээр таб нь барилгыг тодруулна; бусад route-оос шууд сегмент рүү
    if (isHome) { setPicked(id); return; }
    if (pathname === featureById[id].path) return;
    open(id);
  }

  function signOut() {
    leaving.current = true;
    setCollapsedSheets({});
    setPicked("tower");
    logout();
    router.replace("/login");
  }

  const signedIn = !!profile;
  const showTabs = signedIn && !isLogin;
  const snow = !signedIn || snowPaths.some((p) => underPath(pathname, p));
  // Нэвтрэлт шийдэгдэх хүртэл (эсвэл redirect хийж байх үед) хуудсыг харуулахгүй
  const showPage = ready && !restricted && (isLogin ? !profile : signedIn);

  // Wait for both the first page and the intro. A slow login must not replay the moon.
  const [introDone, setIntroDone] = useState(false);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Fallback if animationend is suppressed.
    const timer = window.setTimeout(() => setIntroDone(true), reduced ? 0 : 1760);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!introDone || !showPage || curtain?.key !== 0 || curtain.phase !== "wait") return;
    let second = 0;
    const first = requestAnimationFrame(() => { second = requestAnimationFrame(openCurtain); });
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(second); };
  }, [curtain, introDone, showPage, openCurtain]);

  return <CityContext.Provider value={{ selected, select: setPicked, sheetCollapsed, closeSheet, restoreSheet, go, open, home, startMidnight, sound, seconds, party, onAir, dusk }}>
    <main className={styles.app} data-night={night || undefined}>
      <div className={styles.sky} aria-hidden="true" />
      <CityScene className={styles.city} selected={signedIn ? selected : null} night={night} midnightKey={isHome ? midnightKey : 0}
        interactive={signedIn && isHome} showStart={newYear} newYear={newYear} labels={labels} onSelect={pickInCity} />
      {snow && <Snow />}
      <StageFrame hasTabs={showTabs} />
      {signedIn && isHome && !midnightKey && <div className={styles.titleRow}><LitTitle size="sm" /></div>}

      <header className={styles.top}>
        <div className={styles.chip} role="timer" aria-label={mn.show.countdown}>
          <MenuIcon name="alarm" size={18} />{chipText(party)}
        </div>
        <div className={styles.topRight}>
          {signedIn && <>
            <span id="dev-slot" className={styles.devSlot} />
            <button className={styles.iconBtn} aria-pressed={night} aria-label={night ? "Өдрийн горим" : "Шөнийн горим"} onClick={() => setNight((n) => !n)}>
              <PixelIcon name={night ? "sun" : "moon"} size={20} />
            </button>
            <button className={styles.iconBtn} aria-pressed={sound} aria-label={sound ? mn.show.soundOff : mn.show.soundOn} title={sound ? mn.show.soundOff : mn.show.soundOn} onClick={() => setSound((s) => !s)}>
              <PixelIcon name={sound ? "soundOn" : "soundOff"} size={20} />
            </button>
            <button className={styles.iconBtn} aria-label="Гарах" onClick={signOut}><PixelIcon name="exit" size={20} /></button>
          </>}
        </div>
      </header>

      {showPage ? children : <p role="status" className={styles.status}>Уншиж байна…</p>}

      {showTabs && <nav className={styles.tabs} aria-label="Баярын хот">
        {tabFeatures.map((f) => <button key={f.id} aria-current={selected === f.id || undefined} data-soon={isLocked(f, profile?.admin) || undefined}
          aria-label={isLocked(f, profile?.admin) ? `${f.tab}, ${mn.reveal.tabSoon}` : undefined} onClick={() => tabClick(f.id)}>
          <MenuIcon name={f.icon} size={22} /><span>{f.tab}</span>
        </button>)}
        {profile?.admin && <button onClick={() => go("/admin")}>
          <MenuIcon name="lock" size={22} /><span>{mn.passwordAdmin.kicker}</span>
        </button>}
      </nav>}
      {signedIn && session && profile?.admin && !preview && <DevPanel token={session.token} email={session.user.email} />}
      {signedIn && session && !preview && <FinalMessage key={session.user.id} token={session.token} userId={session.user.id}
        hold={!showPage || isLogin || inGame || !!curtain || midnightKey > 0} onBoard={() => go("/games/leaderboard")} />}
      {curtain && <Curtain key={curtain.key} phase={curtain.phase} onIntroEnd={curtain.key === 0 ? () => setIntroDone(true) : undefined} />}
    </main>
  </CityContext.Provider>;
}

/** Бүтэн дэлгэцийн сегмент (тоолол, гацуур, хөтөлбөр, ширээ): толгой + буцах товч */
export function ScreenFrame({ id, fill, bare, children }: {
  id: BuildingId;
  /** Агуулга нь дэлгэцийг дүүргэж өөрөө гүйлгэнэ (Wrapped) */
  fill?: boolean;
  /** Гарчиг, буцах товчтой толгойг нуух (Wrapped) */
  bare?: boolean;
  children: ReactNode;
}) {
  const { home } = useCity();
  const feature = featureById[id];
  return <>
    <div className={styles.screenBackdrop} aria-hidden="true" />
    <Sweep key={id} />
    <section className={styles.screen} data-fill={fill || undefined} data-bare={bare || undefined}>
      <div className={styles.screenInner}>
        {!bare && <header className={styles.screenHead}>
          <button className={styles.iconBtn} aria-label="Хот руу буцах" onClick={() => home(id)}><PixelIcon name="back" size={18} /></button>
          <div><h1>{feature.title}</h1></div>
        </header>}
        {children}
      </div>
    </section>
  </>;
}
