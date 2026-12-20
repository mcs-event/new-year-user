import type { Metadata, Viewport } from "next";
import { Caveat, Lobster, Lora, Manrope, Plus_Jakarta_Sans } from "next/font/google";
import SessionProvider from "@/components/portal/SessionProvider";
import "./globals.css";

// Гарчиг, тоо, товч: "Sharp Sans Display No. 1" (globals.css) → Plus Jakarta Sans → Manrope
// Plus Jakarta Sans-д үндсэн кирилл байхгүй тул зөвхөн латин; монгол үсэг Manrope-оор нэг мөр харагдана
const manrope = Manrope({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["400", "600", "800"],
  variable: "--font-body",
  display: "swap",
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

// Recap-ийн төгсгөлийн "Баярлалаа" слайд: монгол Ө/Ү-д cyrillic-ext хэрэгтэй; бусад хуудсанд preload хийхгүй
const lobster = Lobster({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: "400",
  variable: "--font-festive",
  display: "swap",
  preload: false,
});
const caveat = Caveat({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["600"],
  variable: "--font-hand",
  display: "swap",
  preload: false,
});
// Ширээний дугаар: Georgia-д зөвхөн "хуучин" цифр (3, 4, 5, 7, 9 мөрнөөс доош унждаг) байдаг тул
// цифрийг Georgia-тай төстэй Lora-аар; зөвхөн латин (цифр, #), бусад хуудсанд preload хийхгүй
const lora = Lora({
  subsets: ["latin"],
  weight: ["600"],
  style: ["italic"],
  variable: "--font-num",
  display: "swap",
  preload: false,
});

// Amplify урьдчилан бэлдсэн (static) хуудсанд RSC хүсэлт ирэхэд ч HTML буцаадаг тул Next хуудас
// солих бүрт бүтэн хуудсаа дахин ачаалж (intro дахин тоглогдож) байсан. Dynamic бол Next сервер
// RSC-г зөв буцаана.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "MCSTechNight Show · Season 5",
  description: "MCSTechNight Show, Season 5 by TechPack: шинэ жилийн шоуны апп",
  appleWebApp: { capable: true, title: "MCSTechNight", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#0d1a3d",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn" className={`${manrope.variable} ${jakarta.variable} ${lobster.variable} ${caveat.variable} ${lora.variable} h-full antialiased`}>
      {/* Browser extension-ууд (жишээ нь ColorZilla-гийн cz-shortcut-listen) body-д attribute нэмдэг тул
          hydration mismatch гарна. suppressHydrationWarning нь зөвхөн энэ элементийн attribute-д үйлчилнэ, хүүхдүүдэд биш. */}
      <body className="min-h-full" suppressHydrationWarning><SessionProvider>{children}</SessionProvider></body>
    </html>
  );
}
