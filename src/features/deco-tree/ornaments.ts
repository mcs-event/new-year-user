import type { OrnamentKind } from "./types";

// Дүрс нь components/OrnamentIcon.tsx (low-poly вектор); color — гэрлийн туяа, сонгосон хүрээ
export const ornamentKinds: { kind: OrnamentKind; label: string; color: string }[] = [
  { kind: "bauble", label: "Бөмбөлөг", color: "#c8323c" },
  { kind: "star", label: "Од", color: "#e8b54a" },
  { kind: "bell", label: "Хонх", color: "#d9a03c" },
  { kind: "gift", label: "Бэлэг", color: "#2f7d5b" },
  { kind: "candy", label: "Чихэр", color: "#c2456f" },
  { kind: "snow", label: "Цасан ширхэг", color: "#4f86c6" },
  { kind: "hat", label: "Өвлийн өвгөний малгай", color: "#c8323c" },
  { kind: "champagne", label: "Шампаны хундага", color: "#e8b54a" },
  { kind: "money", label: "20,000₮", color: "#7bbf6a" },
];

export function ornamentStyle(kind: OrnamentKind) {
  return ornamentKinds.find((item) => item.kind === kind) ?? ornamentKinds[0];
}

export const MESSAGE_MAX = 300;

// Модон дээрх байрлалууд (%) — нэг хуудсанд SLOTS.length чимэглэл
export const SLOTS: [x: number, y: number][] = [
  // Мөр бүр модны тухайн өндөр дэх өргөнийг бүтэн ашиглана: урт нэрүүд хөршөө давхарлахгүйн тулд
  [50, 30], [36, 46], [64, 46], [26, 62], [50, 62],
  [74, 62], [16, 83], [39, 83], [61, 83], [84, 83],
];
