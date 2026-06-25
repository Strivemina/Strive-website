import type { Metadata } from "next";
import { Noto_Sans_TC, Montserrat } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const notoSansTC = Noto_Sans_TC({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  variable: "--font-noto-sans-tc",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "智享空間 — Strive · YFLife 萬通保險",
  description: "Strive 團隊專屬理財與培訓工具箱，融合 AI 角色扮演、保費融資計算器、智享開支票精靈等業務輔助工具。",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-HK" className={`${notoSansTC.variable} ${montserrat.variable}`}>
      <body className="antialiased">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
