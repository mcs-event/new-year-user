"use client";

import { useEffect, useState, type ReactNode } from "react";
import PixelIcon from "@/components/city/PixelIcon";
import FarewellSlide from "./FarewellSlide";
import RecapCitySlide from "./RecapCitySlide";
import { noBreak, recapData, Sample, tenure, tenureMonths } from "./profile";
import type { Profile } from "./SessionProvider";
import { LitTitle } from "./ShowSet";
import { chapters, joinedChapter, YEAR } from "./year2026";
import styles from "./new-year.module.css";

export function personalSlideCount(profile: Profile) {
  return chapters.length + (profile.wrapUps?.length ?? 0) + 3;
}

function CountUp({ to, active }: { to: number; active: boolean }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = reduced ? 1 : Math.min(1, (now - start) / 900);
      setValue(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, active]);
  return <>{value}</>;
}

function StatText({ text, active }: { text: string; active: boolean }) {
  const match = /(\d+)/.exec(text);
  if (!match) return <>{text}</>;
  return <>{text.slice(0, match.index)}<b className={styles.statNumber}><CountUp to={Number(match[1])} active={active} /></b>{text.slice(match.index + match[1].length)}</>;
}

export default function PersonalRecapSlides({ profile, table, startIndex, slideCount, active, close }: {
  profile: Profile;
  table: number | null;
  startIndex: number;
  slideCount: number;
  active: number;
  close: () => void;
}) {
  const { name, company, department, position, wrapUps = [] } = profile;
  const { hiredOn, highlights, sample } = recapData(profile);
  const [copied, setCopied] = useState(false);
  const months = tenureMonths(hiredOn);
  const joined = joinedChapter(hiredOn);
  const personalCount = personalSlideCount(profile);

  async function share() {
    const text = `${name}: MCSTechNight ${YEAR}-ийн тусгай зочин. ${company}-д ${tenure(hiredOn)}. ✦`;
    try {
      if (navigator.share) await navigator.share({ title: `MCSTechNight · ${YEAR} оны тойм`, text });
      else { await navigator.clipboard.writeText(text); setCopied(true); }
    } catch { /* хэрэглэгч цуцалсан */ }
  }

  const slide = (number: number, body: ReactNode) => {
    const index = startIndex + number - 1;
    return <RecapCitySlide key={number} index={index} total={slideCount} active={active === index}>
      {body}
    </RecapCitySlide>;
  };

  return <>
      {slide(1, <>
        <p className={styles.kicker}>{YEAR} оны тусгай зочин</p>
        <strong className={styles.seasonTitle}>Та ✦</strong>
        <strong className={styles.statHuge}>
          {months >= 12 && <><CountUp to={Math.floor(months / 12)} active={active === startIndex} /> жил </>}
          {months % 12 > 0 && <><CountUp to={months % 12} active={active === startIndex} /> сар</>}
          {months === 0 && "1 сараас бага"}
        </strong>
        {(department || position) && <p>{[department, position].filter(Boolean).join(" · ")}</p>}
        <p>{hiredOn}-нээс хойш {company}-ийн тайзан дээр</p>
      </>)}
      {chapters.map((c, k) => slide(k + 2, <>
        <p className={styles.kicker}>{YEAR} · {c.label} {c.sample && <Sample />}</p>
        <strong className={styles.seasonTitle}>{c.title}</strong>
        {k === joined && <span className={styles.debut}>Та энэ үед манай багт нэгдсэн ✦</span>}
        {k < joined && <span className={styles.offStage}>Та энэ үед хараахан ирээгүй байсан</span>}
        <ul className={styles.seasonList}>{c.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
        {k === chapters.length - 1 && highlights.length > 0 && <>
          <p className={styles.kicker}>Таны {YEAR} он {sample && <Sample />}</p>
          <ul className={styles.seasonList} data-mine>{highlights.map((text, i) => <li key={i}><StatText text={text} active={active === startIndex + k + 1} /></li>)}</ul>
        </>}
      </>))}
      {wrapUps.map(({ title, value, people }, index) => slide(chapters.length + 2 + index, <>
        <p className={styles.kicker}>{title}</p>
        <strong className={styles.seasonTitle}>{value}</strong>
        {people.length > 0
          ? <ul className={styles.seasonList}>{people.map((person, i) => <li key={i}>{person}</li>)}</ul>
          : <p>Тантай ижил хүн энэ бүлэгт алга.</p>}
      </>))}
      <FarewellSlide name={name} index={startIndex + personalCount - 2} active={active === startIndex + personalCount - 2} />
      {slide(personalCount, <div className={styles.shareCard}>
        <LitTitle size="md" />
        <p className={styles.kicker}>Special guest</p>
        <strong className={styles.shareName}>{noBreak(name)}</strong>
        <dl>
          {table && <div><dt>Ширээ</dt><dd>#{table}</dd></div>}
          <div><dt>Хамт</dt><dd>{tenure(hiredOn)}</dd></div>
          <div><dt>Он</dt><dd>{YEAR}</dd></div>
        </dl>
        <div className={styles.actions}>
          <button className={styles.primary} onClick={() => void share()}><PixelIcon name="share" size={18} />{copied ? "Хуулсан ✦" : "Хуваалцах"}</button>
          <button className={styles.secondary} onClick={close}>Дуусгах</button>
        </div>
      </div>)}
  </>;
}
