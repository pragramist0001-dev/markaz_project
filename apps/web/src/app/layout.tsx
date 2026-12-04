import type { Metadata } from "next";
import { Nunito, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AOSInit } from "@/components/AOSInit";
import { LanguageProvider } from "@/context/LanguageContext";
import { SiteProvider } from "@/context/SiteContext";
import { GlobalLoader } from "@/components/GlobalLoader";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { WinterSnowOverlay } from "@/components/WinterSnowOverlay";
import SiteShell from "@/components/SiteShell";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "latin-ext", "cyrillic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: "IT Center Surxondaryo | Kelajak kasblarini örganing",
  description: "IT Center Surxondaryo - zamonaviy dasturlaş, dizayn va IT sohalari böyiça sifatli taʼlim markazi. Eng yaxşi mutaxassislar bilan kelajak kasbini egallang.",
  keywords: ["IT Center", "Surxondaryo", "Dasturlaş", "Öquv markaz", "Frontend", "Backend", "Kompyuter savodxonligi", "Ingliz tili", "Termiz"],
  authors: [{ name: "IT Center Surxondaryo" }],
  icons: {
    icon: "/logo.jpg",
    apple: "/logo.jpg",
  },
  openGraph: {
    title: "IT Center Surxondaryo | Kelajak kasblarini örganing",
    description: "Zamonaviy dasturlaş, dizayn va IT sohalari böyiça sifatli taʼlim markazi. Eng yaxşi mutaxassislar bilan kelajak kasbini egallang.",
    url: "https://itcenter-surxondaryo.uz",
    siteName: "IT Center Surxondaryo",
    images: [
      {
        url: "/logo.jpg",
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
      className={`${nunito.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col relative">
        <AmbientBackdrop />
        <WinterSnowOverlay />
        <LanguageProvider>
          <SiteProvider>
            <GlobalLoader />
            <AOSInit />
            {/* SiteShell conditionally shows Navbar/Footer/SocialSidebar — hides them on /admin routes */}
            <SiteShell>
              {children}
            </SiteShell>
          </SiteProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
