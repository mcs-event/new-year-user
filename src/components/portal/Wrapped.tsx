"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import PixelIcon from "@/components/city/PixelIcon";
import { companyStories } from "./companyStories";
import { EmStoryArt, EmStickers } from "./EmStoryArt";
import { SchoolGraphic, SchoolStickers } from "./SchoolStoryArt";
import { recapData, Sample } from "./profile";
import PersonalRecapSlides, { personalSlideCount } from "./PersonalRecapSlides";
import type { Profile } from "./SessionProvider";
import styles from "./new-year.module.css";

const companySlides = companyStories.flatMap(({ company, logo, slides }) =>
  slides.map((slide) => ({ company, logo, ...slide })),
);
const personalStart = companySlides.length + 1;

export default function Wrapped({ profile, table, close }: { profile: Profile; table: number | null; close: () => void }) {
  const { sample } = recapData(profile);
  const slideCount = personalStart + personalSlideCount(profile);
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Keep the dialog below the route curtain.
    if (dialog.current && !dialog.current.open) dialog.current.show();
    const root = scroller.current;
    if (!root) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
      }
    }, { root, threshold: 0.5 });
    root.querySelectorAll("[data-index]").forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [slideCount]);

  function showSlide(index: number) {
    const slide = scroller.current?.querySelector(`[data-index="${index}"]`);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    slide?.scrollIntoView({ block: "start", behavior: reducedMotion ? "instant" : "smooth" });
  }

  return <dialog ref={dialog} aria-label="2026 оны тойм" className={`${styles.dialog} ${styles.wrappedDialog}`}
    onKeyDown={(event) => {
      if (event.key === "Escape") { event.preventDefault(); close(); }
    }}>
    <header className={styles.dialogHead}>
      <button type="button" className={styles.iconBtn} aria-label="Хаах" onClick={close}>
        <PixelIcon name="close" size={18} />
      </button>
    </header>
    <nav className={styles.progress} aria-label="Тоймын слайдууд">
      {Array.from({ length: slideCount }, (_, index) => <button type="button" key={index}
        aria-label={`${index + 1}-р слайд`} aria-current={index === active || undefined}
        data-seen={index < active || undefined} onClick={() => showSlide(index)} />)}
    </nav>
    <div ref={scroller} className={styles.slides}>
      <section data-index={0} className={styles.slide} data-variant="intro">
        <div className={styles.intro}>
          <Image className={styles.introLogo} src="/recap/season5-logo.webp" width={1390} height={1262} priority
            alt="MCSTech Night Show, 5th season · presented by TechPack" />
          {sample && <Sample>Жишээ өгөгдөл</Sample>}
        </div>
        <button type="button" className={styles.recapNext} aria-label="Дараагийн слайд" onClick={() => showSlide(1)}>
          <PixelIcon name="chevronUp" size={20} />
        </button>
      </section>
      {companySlides.map(({ company, logo, theme, topic, text, lead, emphasis }, index) => {
        const detail = text.slice(lead.length);
        const highlightAt = emphasis ? detail.indexOf(emphasis) : -1;
        return <section key={`${company}-${topic}`} data-index={index + 1} className={styles.slide}
          data-variant="company" data-theme={theme} data-topic={topic} data-current={active === index + 1 || undefined}>
          <article className={styles.companyStory}>
            {theme === "eschool" ? <SchoolStickers topic={topic} /> : <EmStickers topic={topic} />}
            <div className={styles.companyLogo}><Image {...logo} alt={company} /></div>
            {theme === "eschool" ? <SchoolGraphic topic={topic} /> : <EmStoryArt topic={topic} />}
            <p className={styles.companyStoryText}>
              <span className={styles.companyStoryLead}>{lead}</span>
              {emphasis && highlightAt >= 0
                ? <>{detail.slice(0, highlightAt)}<strong>{emphasis}</strong>{detail.slice(highlightAt + emphasis.length)}</>
                : detail}
            </p>
          </article>
        </section>;
      })}
      <PersonalRecapSlides profile={profile} table={table} startIndex={personalStart} active={active} close={close} />
    </div>
  </dialog>;
}
