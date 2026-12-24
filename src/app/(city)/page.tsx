"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import MenuIcon from "@/components/city/MenuIcon";
import PixelIcon from "@/components/city/PixelIcon";
import GameDayCard from "@/components/games/GameDayCard";
import { useCity } from "@/components/portal/CityShell";
import { mn } from "@/locales/mn";
import { BigCountdown } from "@/components/portal/Countdown";
import { noBreak } from "@/components/portal/profile";
import { canEnterOffice, featureById, isLocked, officeUrl } from "@/components/portal/routes";
import TableSeat from "@/components/portal/TableSeat";
import { useSession } from "@/components/portal/SessionProvider";
import styles from "@/components/portal/new-year.module.css";
import { isCompany } from "@/config/companies";

// Нүүр: хот + сонгосон барилгын карт (эсвэл мэндчилгээ, өнөөдрийн тоглоом)
export default function HomePage() {
  const router = useRouter();
  const { session, profile, preview } = useSession();
  const {
    selected,
    sheetCollapsed,
    closeSheet,
    restoreSheet,
    open,
    go,
    seconds,
  } = useCity();

  // Хуучин хуваалцах линк `/?tree=<id>` → `/tree/<id>`
  useEffect(() => {
    const shared = new URLSearchParams(window.location.search).get("tree");
    if (shared) router.replace(`/tree/${encodeURIComponent(shared)}`);
  }, [router]);

  if (!session || !profile) return null;
  // Компанийн самбар/барилга дээр дарвал зөвхөн камер ойртоно, карт гарахгүй
  if (isCompany(selected)) return null;
  const feature = selected ? featureById[selected] : null;

  const closeButton = (
    <button
      type="button"
      className={styles.iconBtn}
      aria-label="Хаах"
      onClick={closeSheet}
    >
      <PixelIcon name="close" size={16} />
    </button>
  );

  return (
    <>
      <section
        id="building-sheet"
        className={styles.sheet}
        key={feature?.id ?? "home"}
        data-collapsed={sheetCollapsed || undefined}
        inert={sheetCollapsed}
        aria-live={feature ? "polite" : undefined}
      >
        <div className={styles.sheetBody}>
          {feature ? (
            <>
              <div className={styles.sheetHead}>
                <span className={styles.sheetIcon}>
                  <MenuIcon name={feature.icon} size={26} />
                </span>
                <div>
                  <h2>{feature.title}</h2>
                </div>
                {closeButton}
              </div>
              {feature.id === "blocks" ? <TableSeat framed={false} /> : <>
                <p>{feature.id === "tower" && seconds === 0 ? mn.show.welcome : feature.line}</p>
                {feature.id === "tower" && <BigCountdown seconds={seconds} />}
                <button
                  className={styles.primary}
                  onClick={() => open(feature.id)}
                >
                  {isLocked(feature, profile?.admin)
                    ? <><PixelIcon name="lock" size={14} /> {mn.reveal.soon}</>
                    : feature.action}
                </button>
                {feature.id === "tower" && canEnterOffice(profile.admin) && (
                  <a className={styles.secondary} href={officeUrl(profile.name)} target="_blank" rel="noopener">
                    {mn.office.enter}
                  </a>
                )}
              </>}
            </>
          ) : (
            <>
              <div className={styles.greetingHead}>
                <p className={styles.kicker}>Tonight · Season 5</p>
                {closeButton}
              </div>
              <h1 className={styles.greeting}>
                Тавтай морил,{" "}
                <span className={styles.name}>{noBreak(profile.name)}</span>!
              </h1>
              <p>Өнөө оройн тусгай зочин бол та ✦ </p>
              {!preview && (
                <GameDayCard
                  token={session.token}
                  variant="home"
                  onPlay={(g) => go(`/games/${g}`)}
                  onBoard={() => go("/games/leaderboard")}
                />
              )}
              {/* <p className={styles.hint}>
                Барилга дээр дарж сегмент нээгээрэй. Хотыг чирж эргүүлнэ.
              </p> */}
            </>
          )}
        </div>
      </section>
      {sheetCollapsed && (
        <button
          type="button"
          className={styles.sheetRestore}
          aria-controls="building-sheet"
          aria-expanded={false}
          aria-label={`${feature?.tab ?? "Мэндчилгээ"} картыг дэлгэх`}
          onClick={restoreSheet}
        >
          <PixelIcon name="chevronUp" size={20} />
        </button>
      )}
    </>
  );
}
