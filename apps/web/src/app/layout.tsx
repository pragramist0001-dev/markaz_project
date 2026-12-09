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
  weight: ["400", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://itparktermiz.duckdns.org"
  ),
  title: {
    default: "IT Center Surxondaryo | Kelajak kasblarini örganing",
    template: "%s | IT Center Surxondaryo",
  },
  description:
    "IT Center Surxondaryo — zamonaviy dasturlaş, dizayn, ingliz tili va Study Jobs karyera platformasi. Termizda offline va Özbekiston böylab online taʼlim.",
  keywords: [
    "IT Center",
    "Surxondaryo",
    "Dasturlaş",
    "Öquv markaz",
    "Frontend",
    "Backend",
    "Kompyuter savodxonligi",
    "Ingliz tili",
    "Termiz",
    "Study Jobs",
  ],
  authors: [{ name: "IT Center Surxondaryo" }],
  icons: {
    icon: [
      { url: "/icon.png", sizes: "64x64", type: "image/png" },
      { url: "/logo.jpg", type: "image/jpeg" },
    ],
    shortcut: "/icon.png",
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "IT Center Surxondaryo | Kelajak kasblarini örganing",
    description:
      "Zamonaviy dasturlaş, dizayn, IT kurslari va Study Jobs karyera portali. Offline (Termiz) va Online taʼlim.",
    url: "/",
    siteName: "IT Center Surxondaryo",
    images: [
      {
        url: "/og-preview.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "IT Center Surxondaryo — Rasmiy taʼlim platformasi",
      },
      {
        url: "/logo.jpg",
        width: 800,
        height: 800,
        type: "image/jpeg",
        alt: "IT Center Surxondaryo Logo",
      },
    ],
    locale: "uz_UZ",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "IT Center Surxondaryo | Kelajak kasblarini örganing",
    description:
      "Zamonaviy dasturlaş, dizayn, IT kurslari va Study Jobs karyera portali.",
    images: ["/og-preview.png"],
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
      <body className="min-h-full flex flex-col relative overflow-x-clip">
        <AmbientBackdrop />
        <WinterSnowOverlay />
        <LanguageProvider>
          <SiteProvider>
            <GlobalLoader />
            {/* SiteShell conditionally shows Navbar/Footer/SocialSidebar — hides them on /admin routes */}
            <SiteShell>
              {children}
            </SiteShell>
            <AOSInit />
          </SiteProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
