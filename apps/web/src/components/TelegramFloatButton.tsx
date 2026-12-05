"use client";

import React from "react";
import { useSiteData } from "@/context/SiteContext";

function toTelegramHref(val: string): string {
  const trimmed = (val || "").trim();
  if (!trimmed) return "https://t.me/it_park_surxondaryo";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  const cleanUser = trimmed.replace(/^@/, "");
  return `https://t.me/${cleanUser}`;
}

export function TelegramFloatButton() {
  const { getSetting } = useSiteData();
  const rawAdminTg = getSetting("admin_tg_username");
  const href = toTelegramHref(rawAdminTg || "@it_park_surxondaryo");

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex items-center gap-3 group">
      {/* Hover tooltip */}
      <span className="hidden md:inline-block opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none transition-all duration-200 bg-slate-900 text-white text-xs font-semibold px-3.5 py-2 rounded-xl shadow-lg border border-white/10 whitespace-nowrap">
        Admin bilan boğlaniş (@it_park_surxondaryo)
      </span>

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Admin bilan Telegramda boğlaniş"
        title="Admin bilan Telegramda boğlaniş (@it_park_surxondaryo)"
        className="relative size-12 sm:size-14 rounded-full bg-[#229ED9] hover:bg-[#1b8cc2] text-white shadow-[0_8px_24px_rgba(34,158,217,0.4)] hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center"
      >
        <svg viewBox="0 0 24 24" className="size-5 sm:size-6 -ml-0.5" fill="currentColor">
          <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0Zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635Z" />
        </svg>
      </a>
    </div>
  );
}
