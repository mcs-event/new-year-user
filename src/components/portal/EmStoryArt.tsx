import styles from "./new-year.module.css";
import StoryStickers from "./StoryStickers";

const stickerPaths = {
  products: [
    "M6 10h36v27H6z M6 17h36 M11 13h1m4 0h1 M13 24h10v7H13zm15 0h7m-7 7h7",
    "m8 15 16-8 16 8v18l-16 8-16-8z M8 15l16 8 16-8M24 23v18m-8-30 16 8",
    "M7 8h14v14H7z M27 8h14v14H27z M7 28h14v14H7z M27 35h14m-7-7v14",
    "M9 14h30v24H9z M9 20h30 M16 29h5m6 0h5 M15 10v4m18-4v4",
  ],
  projects: [
    "M8 10h32v29H8z M8 18h32 M15 6v9m18-9v9 M15 27l4 4 8-8 M32 25h3m-3 7h3",
    "M14 11h20v11a10 10 0 0 1-20 0z M14 15H7v4a7 7 0 0 0 7 7m20-11h7v4a7 7 0 0 1-7 7 M24 32v7m-8 2h16",
    "M8 13h32v23H8z M8 22h32 M20 9h8v4m-7 13h6",
    "m24 7 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z",
  ],
  automation: [
    "M13 13h22v22H13z M19 19h10v10H19z M19 7v6m10-6v6m-10 22v6m10-6v6M7 19h6m-6 10h6m22-10h6m-6 10h6",
    "m26 6-14 20h10l-2 16 16-22H25z",
    "M8 11h10v10H8z M30 27h10v10H30z M18 16h8a4 4 0 0 1 4 4v12m-14-7v6a4 4 0 0 0 4 4h10",
    "M9 17a16 16 0 0 1 28-4l3 4m0-8v8h-8M39 31a16 16 0 0 1-28 4l-3-4m0 8v-8h8",
  ],
} as const;

export type EmTopic = keyof typeof stickerPaths;

export function EmStickers({ topic }: { topic: EmTopic }) {
  return <StoryStickers paths={stickerPaths[topic]} angular />;
}

export function EmStoryArt({ topic }: { topic: EmTopic }) {
  return <div className={styles.emStoryArt} aria-hidden="true">
    <svg viewBox="0 0 360 230" fill="none" focusable="false">
      {topic === "products" && <>
        <rect x="35" y="43" width="191" height="130" rx="15" fill="#072834" stroke="#6bf5ef" strokeWidth="2" />
        <path d="M35 63h191M54 53h5m6 0h5m6 0h5" stroke="#6bf5ef" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M54 81h83v72H54z" fill="#14434a" />
        <path d="M66 134V112m15 22V122m15 12V101m15 33V92m45 1h48m-48 16h30m-30 16h38" stroke="#6bf5ef" strokeWidth="5" strokeLinecap="round" />
        <rect x="193" y="90" width="130" height="106" rx="14" fill="#c9f8f3" stroke="#6bf5ef" strokeWidth="2" />
        <path d="M214 121h87m-87 19h87m-87 19h87" stroke="#3a8387" strokeWidth="2.5" />
        <circle cx="222" cy="121" r="6" fill="#166372" /><circle cx="222" cy="140" r="6" fill="#166372" /><circle cx="222" cy="159" r="6" fill="#166372" />
        <path d="M250 47h30m-15-15v30M68 195h48m-24-8v16" stroke="#6bf5ef" strokeWidth="2.5" strokeLinecap="round" />
      </>}
      {topic === "projects" && <>
        <g transform="translate(45 46) rotate(-7 100 65)">
          <rect width="193" height="136" rx="14" fill="#f0e6fe" stroke="#8d70be" strokeWidth="2" />
          <path d="M17 27h100M17 51h157M17 76h157m-157 25h157M47 44v69m41-69v69m43-69v69" stroke="#b7a4d2" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 57h48m-14 25h67m-24 25h58" stroke="#8661bc" strokeWidth="9" strokeLinecap="round" />
        </g>
        <path d="m246 138-19 52 25-8 14 20 13-56" fill="#8053b8" />
        <circle cx="266" cy="111" r="45" fill="#c5a8f1" stroke="#7048a5" strokeWidth="3" />
        <circle cx="266" cy="111" r="34" fill="#f7ecff" stroke="#936ac8" strokeWidth="2" strokeDasharray="3 4" />
        <path d="m252 111 11 11 19-22" stroke="#5c3692" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </>}
      {topic === "automation" && <>
        <path d="M43 60h76l28 45h67l27-45h76M43 171h76l28-45h67l27 45h76" stroke="#778aee" strokeWidth="2" strokeDasharray="5 7" />
        <path className={styles.emSignal} d="M43 60h76l28 45h67l27-45h76M43 171h76l28-45h67l27 45h76" stroke="#8df7e8" strokeWidth="3" strokeDasharray="13 230" strokeLinecap="round" />
        <rect x="127" y="64" width="106" height="106" rx="22" fill="#27396f" stroke="#9caeff" strokeWidth="2" />
        <rect x="146" y="83" width="68" height="68" rx="12" fill="#172244" stroke="#8df7e8" strokeWidth="2" />
        <path d="M183 90l-17 27h14l-5 23 21-31h-15Z" fill="#8df7e8" />
        <path d="M158 55v9m22-9v9m22-9v9m-44 106v9m22-9v9m22-9v9" stroke="#9caeff" strokeWidth="3" strokeLinecap="round" />
        <g fill="#1d2c56" stroke="#8df7e8" strokeWidth="3">
          <circle cx="43" cy="60" r="12" /><circle cx="43" cy="171" r="12" />
          <circle cx="317" cy="60" r="12" /><circle cx="317" cy="171" r="12" />
        </g>
      </>}
    </svg>
  </div>;
}
