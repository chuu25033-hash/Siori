import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Noto_Sans_JP, Noto_Serif_JP } from "next/font/google";
import { AmbientAudioProvider } from "@/components/audio/AmbientAudioProvider";
import { ThemeScript } from "@/components/layout/ThemeScript";
import { AuthProvider } from "@/stores/AuthProvider";
import { CloudSyncProvider } from "@/stores/CloudSyncProvider";
import { GameProvider } from "@/stores/GameProvider";
import { SettingsProvider } from "@/stores/SettingsProvider";
import { SubjectsProvider } from "@/stores/SubjectsProvider";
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
  title: "白夜の灯 - BYAKUYA NO AKARI -",
  description: "年が明けない十二月の窓辺で、あなたが机に向かった時間そのものに、静かな灯を。",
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
        <SettingsProvider>
          <AuthProvider>
            <GameProvider>
              <SubjectsProvider>
                <CloudSyncProvider>
                  <AmbientAudioProvider>{children}</AmbientAudioProvider>
                </CloudSyncProvider>
              </SubjectsProvider>
            </GameProvider>
          </AuthProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
