// Цэс (доод tab, барилгын sheet), countdown chip-ийн гөлгөр шугаман icon — 24x24, өнгө нь currentColor
export const MENU_ICON_PATHS = {
  // Шинэ он: салютын дэлбэрэлт
  fireworks: "M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1M12 10.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z",
  tree: "M12 3 7 10h3l-4.5 6h13L14 10h3zM12 16v5",
  trophy: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v5M9 18h6v3H9z",
  gift: "M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C10.5 4 7 3.5 7 5.5S10 7 12 7zM12 7c1.5-3 5-3.5 5-1.5S14 7 12 7z",
  hall: "M3 10l9-6 9 6M5 10v9M9.5 10v9M14.5 10v9M19 10v9M3 21h18",
  clock: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 7v5l3 2",
  team: "M9 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM3 20a6 6 0 0 1 12 0M17 6.5a2.5 2.5 0 1 1 0 5M17.5 14.5A5 5 0 0 1 21 19",
  // Countdown chip: сэрүүлэгтэй цаг (Хөтчийн clock-оос хонх, хөлөөрөө ялгарна)
  alarm: "M12 6a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM12 9.5V13l2.5 1.5M3 6.5 6.5 3M21 6.5 17.5 3M7 19.5l-1.5 2M17 19.5l1.5 2",
  lock: "M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM8 11V7a4 4 0 0 1 8 0v4",
} as const;

export type MenuIconName = keyof typeof MENU_ICON_PATHS;

export default function MenuIcon({ name, size = 22 }: { name: MenuIconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={MENU_ICON_PATHS[name]} />
  </svg>;
}
