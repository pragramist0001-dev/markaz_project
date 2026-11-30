"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SocialSidebar } from "@/components/layout/SocialSidebar";
import { TelegramFloatButton } from "@/components/TelegramFloatButton";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isStandalone = pathname?.startsWith("/admin") || pathname?.startsWith("/jobs");

  if (isStandalone) {
    // Admin panel va TechJobs portali — o'zining alohida layouti bilan
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <SocialSidebar />
      {children}
      <Footer />
      <TelegramFloatButton />
    </>
  );
}
