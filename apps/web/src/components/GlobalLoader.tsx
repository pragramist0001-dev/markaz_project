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
    if (isAdmin) {
      setPhase("done");
      return;
    }

    // Show quick entrance only once per browser tab session so navigation/reloads feel instant
    try {
      if (sessionStorage.getItem("itc_splash_seen")) {
        setPhase("done");
        return;
      }
      sessionStorage.setItem("itc_splash_seen", "1");
    } catch {}

    const openTimer = setTimeout(() => {
      setPhase("opening");
    }, 320);

    const doneTimer = setTimeout(() => {
      setPhase("done");
    }, 620);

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
      className={`fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden ${
        isOpening ? "pointer-events-none" : ""
      }`}
    >
      {/* Top & bottom curtains that open smoothly away from the centered logo */}
      <div
        className={`absolute inset-x-0 top-0 h-1/2 bg-background transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isOpening ? "-translate-y-full" : "translate-y-0"
        }`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 h-1/2 bg-background transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isOpening ? "translate-y-full" : "translate-y-0"
        }`}
      />

      {/* Center Logo Stage */}
      <div
        className={`relative z-10 flex flex-col items-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpening ? "scale-110 opacity-0" : "scale-100 opacity-100"
        }`}
      >
        <div className="relative size-32 sm:size-36 flex items-center justify-center animate-loader-logo">
          {/* Thin animated SVG ring */}
          <svg
            className="absolute inset-0 size-full"
            viewBox="0 0 100 100"
            fill="none"
          >
            <circle
              cx="50"
              cy="50"
              r="45"
              className="stroke-border"
              strokeWidth="2"
            />
            <circle
              cx="50"
              cy="50"
              r="45"
              className="stroke-primary animate-loader-ring"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          {/* Logo inside ring */}
          <div className="size-22 sm:size-24 rounded-2xl overflow-hidden bg-white shadow-sm border border-border/60 flex items-center justify-center p-1.5">
            <img
              src={logoSrc}
              alt="IT Center Surxondaryo"
              onError={(e) => {
                if (!e.currentTarget.src.endsWith("/logo.jpg")) {
                  e.currentTarget.src = "/logo.jpg";
                }
              }}
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
        </div>

        {/* Brand name & subtle progress bar */}
        <div className="mt-6 flex flex-col items-center gap-2.5">
          <span className="text-xs font-extrabold tracking-[0.22em] text-foreground uppercase">
            {siteName}
          </span>
          <div className="w-36 h-[3px] rounded-full bg-secondary overflow-hidden">
            <div className="h-full w-full bg-primary rounded-full animate-loader-bar" />
          </div>
        </div>
      </div>
    </div>
  );
}
