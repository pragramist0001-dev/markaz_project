import { Suspense } from 'react';
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AOSInit } from "@/components/AOSInit";
import { LanguageProvider } from "@/context/LanguageContext";
import { GlobalLoader } from "@/components/GlobalLoader";
import SiteShell from "@/components/SiteShell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "IT Center Surxondaryo | Kelajak kasblarini o'rganing",
  description: "IT Center Surxondaryo - zamonaviy dasturlash, dizayn va IT sohalari bo'yicha sifatli ta'lim markazi. Eng yaxshi mutaxassislar bilan kelajak kasbini egallang.",
  keywords: ["IT Center", "Surxondaryo", "Dasturlash", "O'quv markaz", "Frontend", "Backend", "Kompyuter savodxonligi", "Ingliz tili", "Termiz"],
  authors: [{ name: "IT Center Surxondaryo" }],
  icons: {
    icon: "/Logo.jpg",
    apple: "/Logo.jpg",
  },
  openGraph: {
    title: "IT Center Surxondaryo | Kelajak kasblarini o'rganing",
    description: "Zamonaviy dasturlash, dizayn va IT sohalari bo'yicha sifatli ta'lim markazi. Eng yaxshi mutaxassislar bilan kelajak kasbini egallang.",
    url: "https://itcenter-surxondaryo.uz",
    siteName: "IT Center Surxondaryo",
    images: [
      {
        url: "/Logo.jpg",
        width: 800,
        height: 800,
        alt: "IT Center Surxondaryo Logo",
      },
    ],
    locale: "uz_UZ",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="uz"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col relative">
        <LanguageProvider>
          <Suspense fallback={null}>
            <GlobalLoader />
          </Suspense>
          <AOSInit />
          {/* SiteShell conditionally shows Navbar/Footer/SocialSidebar — hides them on /admin routes */}
          <SiteShell>
            {children}
          </SiteShell>
        </LanguageProvider>
      </body>
    </html>
  );
}
