"use client";

import type { CSSProperties } from "react";
import { ScreenFrame, useCity } from "@/components/portal/CityShell";
import { BigCountdown } from "@/components/portal/Countdown";
import { firstNameOf, noBreak } from "@/components/portal/profile";
import { canEnterOffice, officeUrl } from "@/components/portal/routes";
import { useSession } from "@/components/portal/SessionProvider";
import { mn } from "@/locales/mn";
import styles from "@/components/portal/new-year.module.css";

// Showtime (Central Park Tower): Шинэ он хүртэлх тоолол
export default function CountdownPage() {
  const { profile } = useSession();
  const { seconds, dusk, startMidnight } = useCity();
  if (!profile) return null;
  return (
    <ScreenFrame id="tower">
      <section
        className={styles.signFrame}
        style={{ "--dusk": dusk } as CSSProperties}
      >
        <div className={styles.countHero}>
          <div className={styles.signHead}>
            <p className={styles.kicker}>{seconds === 0 ? mn.show.welcome : "Эвент хүртэл"}</p>
          </div>
          <BigCountdown seconds={seconds} />
          <h2>
            Шинэ жилийн мэнд,{" "}
            <span className={styles.name}>{noBreak(firstNameOf(profile.name))}</span>!
          </h2>
          {/* <p>{profile.company} · 00:00-д хот бүхэлдээ гэрэлтэнэ ✦</p> */}
        </div>
      </section>
      <button className={styles.secondary} onClick={startMidnight}>
        ✦ Салют буудуулах ✦
      </button>
      {canEnterOffice(profile.admin) && (
        <a className={styles.secondary} href={officeUrl(profile.name)} target="_blank" rel="noopener">
          {mn.office.enter}
        </a>
      )}
    </ScreenFrame>
  );
}
