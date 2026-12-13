import styles from "./new-year.module.css";

export default function StoryStickers({ paths, angular = false }: { paths: readonly string[]; angular?: boolean }) {
  return <div className={styles.storyStickers} aria-hidden="true">
    {paths.map((path) => <svg key={path} viewBox="0 0 48 48" focusable="false">
      {angular
        ? <path d="M11 2h26l9 9v26l-9 9H11l-9-9V11Z" fill="var(--story-accent)" stroke="var(--story-paper)" strokeWidth="2.5" />
        : <rect x="2" y="2" width="44" height="44" rx="15" fill="var(--story-accent)" stroke="var(--story-paper)" strokeWidth="2.5" />}
      <path d={path} transform="translate(5 5) scale(.8)" fill="none" stroke="var(--sticker-ink, var(--story-ink))"
        strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>)}
  </div>;
}
