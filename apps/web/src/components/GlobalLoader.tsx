"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useSiteData } from "@/context/SiteContext";

export function GlobalLoader() {
  const pathname = usePathname();
  const { getSetting, getSettingImage } = useSiteData();
  const [phase, setPhase] = useState<"entering" | "opening" | "done">("entering");

  const isAdmin = pathname?.startsWith("/admin");
  const logoSrc = getSettingImage("site_logo", "/logo.jpg");
  const siteName = getSetting("site_name") || "IT Center Surxondaryo";

  useEffect(() => {
    // Skip duplicate web splash inside React Native app (native loader handles startup)
    if (isAdmin || (typeof window !== "undefined" && "ReactNativeWebView" in window)) {
      queueMicrotask(() => setPhase("done"));
      return;
    }

    // Show clean branded entrance once per tab session so navigation stays instant
    try {
      if (sessionStorage.getItem("itc_splash_seen")) {
        queueMicrotask(() => setPhase("done"));
        return;
      }
      sessionStorage.setItem("itc_splash_seen", "1");
    } catch {}

    const openTimer = setTimeout(() => {
      setPhase("opening");
    }, 180);

    const doneTimer = setTimeout(() => {
      setPhase("done");
    }, 420);

    return () => {
      clearTimeout(openTimer);
      clearTimeout(doneTimer);
    };
  }, [isAdmin]);

  if (isAdmin || phase === "done") return null;

  const isOpening = phase === "opening";

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-background transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isOpening ? "opacity-0 scale-[1.03] pointer-events-none" : "opacity-100 scale-100"
      }`}
    >
      {/* Subtle center halo */}
      <div
        className="absolute w-72 h-72 rounded-full opacity-25 dark:opacity-20 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, var(--primary) 0%, transparent 70%)",
        }}
      />

      {/* Center Logo Stage */}
      <div className="relative z-10 flex flex-col items-center animate-loader-logo">
        <div className="relative size-32 sm:size-36 flex items-center justify-center">
          {/* Outer orbital track & draw ring */}
          <svg
            className="absolute inset-0 size-full"
            viewBox="0 0 100 100"
            fill="none"
          >
            <circle
              cx="50"
              cy="50"
              r="46"
              className="stroke-border"
              strokeWidth="1.75"
            />
            <circle
              cx="50"
              cy="50"
              r="46"
              className="stroke-primary animate-loader-ring"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          {/* Inner counter-rotating subtle accent ring */}
          <svg
            className="absolute inset-2.5 size-[calc(100%-1.25rem)] animate-spin"
            style={{ animationDuration: "3.2s" }}
            viewBox="0 0 100 100"
            fill="none"
          >
            <circle
              cx="50"
              cy="50"
              r="46"
              className="stroke-primary/35"
              strokeWidth="1.5"
              strokeDasharray="48 180"
              strokeLinecap="round"
            />
          </svg>

          {/* Logo card */}
          <div className="size-20 sm:size-22 rounded-2xl overflow-hidden bg-white shadow-md border border-border/80 flex items-center justify-center p-1.5">
            <img
              src={logoSrc}
              alt={siteName}
              onError={(e) => {
                if (!e.currentTarget.src.endsWith("/logo.jpg")) {
                  e.currentTarget.src = "/logo.jpg";
                }
              }}
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
        </div>

        {/* Brand typography & progress */}
        <div className="mt-6 flex flex-col items-center gap-2 text-center px-4">
          <span className="text-xs font-black tracking-[0.22em] text-foreground uppercase">
            {siteName}
          </span>
          <span className="text-[11px] font-medium text-muted-foreground">
            Taʼlim va Karyera Portali
          </span>
          <div className="mt-1.5 w-40 h-[3px] rounded-full bg-secondary overflow-hidden">
            <div className="h-full w-full bg-primary rounded-full animate-loader-bar" />
          </div>
        </div>
      </div>
    </div>
  );
}
