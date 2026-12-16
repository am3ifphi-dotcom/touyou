import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { GameProvider } from "@/lib/game/store";

export const metadata: Metadata = {
  title: "桐葉高等学校 公式ウェブサイト",
  description:
    "桐葉高等学校の公式ウェブサイトです。学校案内、コース紹介（中高一貫コース・理数科）、施設紹介、新着情報、アクセスなどをご案内しています。",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body className="antialiased">
        <GameProvider>{children}</GameProvider>
      </body>
    </html>
  );
}
