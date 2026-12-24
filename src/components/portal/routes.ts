// Хот бол цэс: барилга бүр шоуны нэг сегмент, сегмент бүр өөрийн route-тэй
import type { BuildingId } from "@/components/city/cityEngine";
import type { MenuIconName } from "@/components/city/MenuIcon";
import { nowMs } from "@/lib/games";
import { mn } from "@/locales/mn";

export type Feature = {
  id: BuildingId;
  path: string;
  tab: string;
  icon: MenuIconName;
  title: string;
  line: string;
  action: string;
  /** Түгжээтэй: цэсэнд цоож + "Удахгүй", дэлгэц нь "Тун удахгүй" хөшиг */
  soon?: boolean;
  /** `soon` байсан ч админд нээлттэй (бүгдэд нээхээс өмнө админ урьдчилж үзнэ) */
  adminEarly?: boolean;
};

/** Энэ хэрэглэгчид түгжээтэй юу: `soon`, гэхдээ `adminEarly` бол админд нээлттэй */
export function isLocked(feature: Feature, admin?: boolean) {
  return !!feature.soon && !(feature.adminEarly && admin);
}

export const features: Feature[] = [
  {
    id: "tower",
    path: "/countdown",
    tab: "Шинэ он",
    icon: "fireworks",
    title: "Showtime",
    line: "Шинэ оныг хамтдаа угтах мөч ойртлоо!",
    action: "Showtime",
  },
  {
    id: "tree",
    path: "/tree",
    tab: "Гацуур",
    icon: "tree",
    title: "Center Stage",
    line: "Хамт олныхоо модыг чимэглээрэй",
    action: "Мод чимэглэх",
  },
  {
    id: "cafe",
    path: "/games",
    tab: mn.hub.tab,
    icon: "trophy",
    title: mn.hub.title,
    line: mn.hub.line,
    action: mn.hub.action,
  },
  {
    id: "hall",
    path: "/recap",
    tab: "Тойм",
    icon: "gift",
    title: "Wrapped",
    line: "Өнгөрсөн жилийн ололт амжилтуудыг эргэн нэг санацгаая.",
    action: "Эргэн санах",
  },
  {
    id: "neighbour",
    path: "/agenda",
    tab: "Хөтөч",
    icon: "clock",
    title: "Run of Show",
    line: "",
    action: "Хөтөлбөр нээх",
  },
  {
    id: "blocks",
    path: "/table",
    tab: "Ширээ",
    icon: "team",
    title: "Ширээний хуваарилалт",
    line: "Та аль ширээнд, хэнтэй хамт суухаа шалгаарай.",
    action: "Ширээгээ харах",
  },
];

/** Central Park Office: олон хүн зэрэг ордог 3D ертөнц (virtual апп, тусдаа Lightsail дээр) */
const OFFICE_URL = "https://47-131-51-210.sslip.io/";

/** "Овог Нэр" → "О.Нэр": office дээрх дүрийн толгой дээр харагдах нэр. Нэг үгтэй бол хэвээр. */
export function initialName(fullName: string) {
  const [lastName, ...rest] = fullName.trim().split(/\s+/);
  return rest.length ? `${lastName.charAt(0)}.${rest.join(" ")}` : lastName;
}

// Оффис руу орох товч: 24 Dec 2026, 17:00 (Улаанбаатар)-аас бүх хүнд, түүнээс өмнө зөвхөн админд
const OFFICE_OPEN_AT = Date.parse("2026-12-24T17:00:00+08:00");

/** Оффис руу орох товч харагдах уу (DEV цагийг дагана) */
export const canEnterOffice = (admin?: boolean) => Boolean(admin) || nowMs() >= OFFICE_OPEN_AT;

export const officeUrl = (fullName: string) =>
  `${OFFICE_URL}?name=${encodeURIComponent(initialName(fullName))}`;

/** Доод цэсний товчнууд: Ширээ нь Хөтөч дотор байгаа тул тусдаа товчгүй */
export const tabFeatures = features.filter((f) => f.id !== "blocks");

export const featureById = Object.fromEntries(
  features.map((f) => [f.id, f]),
) as Record<BuildingId, Feature>;
export const labels = Object.fromEntries(
  features.map((f) => [f.id, f.title]),
) as Record<BuildingId, string>;

/** Route-д харгалзах барилга (хотод тодруулна); нүүр хуудсанд null */
export function featureForPath(pathname: string): BuildingId | null {
  if (pathname === "/organizer") return "cafe";
  const hit = features.find(
    (f) => pathname === f.path || pathname.startsWith(`${f.path}/`),
  );
  return hit?.id ?? null;
}

/** Цасан ширхэг бүтэн дэлгэцийн сегментүүд дээр л орно */
export const snowPaths = ["/login", "/countdown", "/tree", "/agenda", "/table"];

/** `?next=` зөвхөн энэ сайтын доторх зам байж болно */
export function safeNext(raw: string | null): string | null {
  return raw &&
    raw.startsWith("/") &&
    !raw.startsWith("//") &&
    !raw.startsWith("/login")
    ? raw
    : null;
}
