import { MENU_ICON_PATHS } from "./MenuIcon";

// Товч, толгой, компанийн icon — гөлгөр шугаман, 24x24, өнгө нь currentColor.
// Нэр нь түүхэн (өмнө нь 7x7 пиксел байсан); дуудах газруудыг өөрчлөхгүйн тулд хадгалав.
const ICONS = {
  ...MENU_ICON_PATHS,
  tower: "M12 2v3M8 21V9l4-4 4 4v12M5 21h14M12 11a2 2 0 1 1 0 4 2 2 0 0 1 0-4z",
  // Backend-ийн хөтөлбөрийн контент "cup" нэр ашигладаг
  cup: MENU_ICON_PATHS.trophy,
  moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
  sun: "M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  soundOn: "M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12",
  soundOff: "M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6",
  exit: "M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M15 8l4 4-4 4M19 12H9",
  back: "M19 12H5M11 6l-6 6 6 6",
  snow: "M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9 4l3 2 3-2M9 20l3-2 3 2M6.6 5.4 6.8 9l-3.2 1.6M17.4 5.4 17.2 9l3.2 1.6M3.6 13.4 6.8 15l-.2 3.6M20.4 13.4 17.2 15l.2 3.6",
  gift: "M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C10.5 4 7 3.5 7 5.5S10 7 12 7zM12 7c1.5-3 5-3.5 5-1.5S14 7 12 7z",
  down: "M6 9l6 6 6-6",
  up: "M6 15l6-6 6 6",
  close: "M6 6l12 12M18 6 6 18",
  check: "M5 12.5l4.5 4.5L19 7.5",
  chevronUp: "M6 15l6-6 6 6",
  share: "M12 3v12M7.5 7.5 12 3l4.5 4.5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6",
} as const;

export type IconName = keyof typeof ICONS;

export default function PixelIcon({ name, size = 22 }: { name: IconName; size?: number }) {
  // Серверээс ирсэн үл мэдэгдэх нэр хуудсыг унагахгүй
  const path = ICONS[name];
  if (!path) return null;
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path} />
  </svg>;
}
