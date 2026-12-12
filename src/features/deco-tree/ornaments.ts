import type { OrnamentKind } from "./types";

// Дүрс нь components/OrnamentIcon.tsx (low-poly вектор); color — гэрлийн туяа, сонгосон хүрээ
export const ornamentKinds: {
  kind: OrnamentKind;
  label: string;
  color: string;
}[] = [
  { kind: "candy", label: "Чихрэн таяг", color: "#c2456f" },
  { kind: "snowman", label: "Цасан хүн", color: "#4f86c6" },
  { kind: "stocking", label: "Оймс", color: "#c8323c" },
  { kind: "bauble", label: "Бөмбөлөг", color: "#c8323c" },
  { kind: "wreath", label: "Хэлхээ", color: "#2f7d5b" },
  { kind: "cake", label: "Бялуу", color: "#d9383f" },
  { kind: "gingerbread", label: "Жигнэмэг хүн", color: "#d08a4c" },
  { kind: "bow", label: "Тууз", color: "#c8323c" },
  { kind: "money", label: "20K", color: "#7bbf6a" },
];

export function ornamentStyle(kind: OrnamentKind) {
  return ornamentKinds.find((item) => item.kind === kind) ?? ornamentKinds[0];
}

export const MESSAGE_MAX = 300;

// Модон дээрх байрлалууд (%) — нэг хуудсанд SLOTS.length чимэглэл
export const SLOTS: [x: number, y: number][] = [
  // Мөр бүр модны тухайн өндөр дэх өргөнийг бүтэн ашиглана: урт нэрүүд хөршөө давхарлахгүйн тулд
  [50, 30],
  [38, 46],
  [62, 46],
  [28, 62],
  [50, 62],
  [72, 62],
  [16, 83],
  [39, 83],
  [61, 83],
  [84, 83],
];
