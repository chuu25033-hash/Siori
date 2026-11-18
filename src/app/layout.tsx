import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Noto_Sans_JP, Noto_Serif_JP } from "next/font/google";
import { ThemeScript } from "@/components/layout/ThemeScript";
import { SettingsProvider } from "@/stores/SettingsProvider";
import "./globals.css";

const notoSerif = Noto_Serif_JP({
  variable: "--font-noto-serif-jp",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  preload: false,
});

const notoSans = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  weight: ["400", "500"],
  subsets: ["latin"],
  preload: false,
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

// タイマー数字用。細いウェイトでも数字の形が端正で、tabular-nums に対応する
const inter = Inter({
  variable: "--font-inter",
  weight: ["200", "300"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "記憶の栞 - SHIORI -",
  description: "静かな縁側で、今日の学びを綴る。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ja"
      className={`${notoSerif.variable} ${notoSans.variable} ${jetbrainsMono.variable} ${inter.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full">
        <SettingsProvider>{children}</SettingsProvider>
      </body>
    </html>
  );
}
