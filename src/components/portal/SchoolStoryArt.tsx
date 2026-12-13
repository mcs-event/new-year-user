import styles from "./new-year.module.css";

const stickerPaths = {
  dashboard: [
    "M8 9h32v23H8z M18 39h12m-6-7v7 M13 25l7-7 5 4 9-7",
    "M18 7h12v6h7v28H11V13h7z M18 13h12 M17 27l4 4 10-10",
    "M24 6a18 18 0 1 0 18 18H24z M29 6v13h13A13 13 0 0 0 29 6z",
    "M9 34h30 M12 30V20h6v10 M21 30V15h6v15 M30 30V9h6v21",
  ],
  notebook: [
    "M8 32 30 10l8 8-22 22-10 2z M26 14l8 8 M8 32l8 8",
    "M24 13c-5-4-11-5-18-2v23c7-3 13-2 18 2 5-4 11-5 18-2V11c-7-3-13-2-18 2zm0 0v23",
    "M15 10h18v8h8v16h-8v6H15v-6H7V18h8z M19 23v2m10-2v2m-10 7h10",
    "M24 6c2 11 5 14 16 18-11 2-14 5-16 16-2-11-5-14-16-16 11-4 14-7 16-18z",
  ],
  commute: [
    "M6 23 24 8l18 15 M11 20v19h26V20 M21 39V28h6v11",
    "M8 11h32v23H8z M12 34v5m24-5v5M8 23h32 M15 29h1m16 0h1",
    "M24 42s13-13 13-22a13 13 0 1 0-26 0c0 9 13 22 13 22z M24 15a5 5 0 1 0 0 10 5 5 0 1 0 0-10z",
    "M7 19h34v20H7z M4 19 24 7l20 12 M20 39V28h8v11 M12 26h4m16 0h4",
  ],
} as const;

export type SchoolTopic = keyof typeof stickerPaths;

export function SchoolStickers({ topic }: { topic: SchoolTopic }) {
  return <div className={styles.schoolStickers} aria-hidden="true">
    {stickerPaths[topic].map((path) => <svg key={path} viewBox="0 0 48 48" focusable="false">
      <rect x="2" y="2" width="44" height="44" rx="15" fill="var(--story-accent)" stroke="var(--story-paper)" strokeWidth="2.5" />
      <path d={path} transform="translate(5 5) scale(.8)" fill="none" stroke="var(--story-ink)"
        strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>)}
  </div>;
}

export function SchoolGraphic({ topic }: { topic: SchoolTopic }) {
  return <div className={styles.schoolGraphic} aria-hidden="true">
    <svg viewBox="0 0 320 210" fill="none" focusable="false">
      <ellipse cx="160" cy="177" rx="115" ry="16" fill="#000" opacity=".18" />
      <g fill="var(--story-accent)" opacity=".75">
        <circle cx="38" cy="51" r="4" /><circle cx="283" cy="42" r="5" />
        <path d="M53 83h16m-8-8v16m195 49h16m-8-8v16" stroke="var(--story-accent)" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      {topic === "dashboard" && <>
        <rect x="70" y="32" width="183" height="137" rx="17" fill="#effbe9" />
        <path d="M70 53a21 21 0 0 1 21-21h141a21 21 0 0 1 21 21v10H70Z" fill="var(--story-accent)" />
        <path d="M94 84h137M94 109h137M94 134h137" stroke="#abd0bb" strokeWidth="2" />
        <path d="M100 146v-26h24v26m16 0v-38h24v38m16 0V91h24v55" fill="#529375" />
        <path className={styles.schoolRouteLine} d="m94 123 44-25 33 8 51-28" stroke="#194638" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="222" cy="78" r="6" fill="#194638" />
        <circle cx="90" cy="48" r="3" fill="#194638" /><circle cx="101" cy="48" r="3" fill="#194638" />
      </>}
      {topic === "notebook" && <>
        <path d="M60 57q53-22 100 9 47-31 100-9v113q-53-22-100 7-47-29-100-7Z" fill="#e6ddff" />
        <path d="M160 66v108m-86-91q38-9 70 9m-70 12q38-9 70 9m-70 12q38-9 70 9m32-42q31-14 68-11m-68 32q31-14 68-11m-68 32q31-14 68-11" stroke="#7666ac" strokeWidth="3" strokeLinecap="round" />
        <path d="M166 45q-5 25-30 30 25 5 30 30 5-25 30-30-25-5-30-30Z" fill="#fbcf7b" stroke="#342553" strokeWidth="3" />
        <path d="M216 32q-2 13-15 15 13 2 15 15 2-13 15-15-13-2-15-15Z" fill="#ffedbd" />
      </>}
      {topic === "commute" && <>
        <path d="M46 138c58 0 57 39 113 39s66-58 120-58" stroke="#a15843" strokeWidth="21" strokeLinecap="round" />
        <path className={styles.schoolRouteLine} d="M46 138c58 0 57 39 113 39s66-58 120-58" stroke="#ffe2a3" strokeWidth="3" strokeLinecap="round" strokeDasharray="7 9" />
        <path d="M40 102V74l28-22 28 22v28Z" fill="#ffddab" />
        <path d="m34 77 34-29 34 29" stroke="#e58968" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M61 102V83h14v19" fill="#914837" />
        <path d="M229 103V65l28-20 28 20v38Z" fill="#ffdfae" />
        <path d="M239 75h8v9h-8zm27 0h8v9h-8zm-14 12h10v16h-10z" fill="#984a3b" />
        <path d="m225 67 32-24 32 24" stroke="#df8762" strokeWidth="6" strokeLinecap="round" />
        <path d="M257 42V27h13l-4 5 4 4h-13" fill="#ffd082" />
        <g transform="translate(110 102)">
          <rect width="88" height="43" rx="12" fill="#ffd082" />
          <path d="M10 10h45v15H10zm52 0h15v15H62z" fill="#743d32" />
          <path d="M8 33h10m53 0h9" stroke="#fff1cf" strokeWidth="4" strokeLinecap="round" />
          <circle cx="21" cy="43" r="9" fill="#2b2025" /><circle cx="68" cy="43" r="9" fill="#2b2025" />
        </g>
      </>}
    </svg>
  </div>;
}
