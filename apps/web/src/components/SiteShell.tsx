"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SocialSidebar } from "@/components/layout/SocialSidebar";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    // Admin panel — faqat content, Navbar/Footer yo'q
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <SocialSidebar />
      {children}
      <Footer />
    </>
  );
}
