"use client";

import React from "react";
import Link from "next/link";
import { Phone, Send, ArrowRight } from "lucide-react";
import { useSiteData } from "@/context/SiteContext";

export function JobsFooter() {
  const { getSetting, getSettingImage } = useSiteData();

  const logoSrc = getSettingImage("site_logo", "/logo.jpg");
  const slogan = getSetting("site_slogan");
  const phone = getSetting("site_phone");
  const supportTgRaw = getSetting("support_telegram");
  const supportTgHref = supportTgRaw.startsWith("http")
    ? supportTgRaw
    : `https://t.me/${supportTgRaw.replace(/^@/, "")}`;
  const supportTgLabel = supportTgRaw.startsWith("http")
    ? "@" + supportTgRaw.split("/").filter(Boolean).pop()
    : supportTgRaw.startsWith("@")
    ? supportTgRaw
    : `@${supportTgRaw}`;

  return (
    <footer className="bg-slate-950 text-slate-100 border-t border-white/10 mt-auto">
      <div className="container mx-auto px-4 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          {/* Logo & Slogan */}
          <div className="space-y-3 max-w-md">
            <Link
              href="/jobs"
              className="inline-flex items-center gap-3 bg-white/5 p-2 pr-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors"
            >
              <img
                src={logoSrc}
                alt="IT Center Surxondaryo"
                className="h-12 w-auto object-contain rounded-xl"
              />
              <div>
                <div className="font-black text-base text-white leading-tight">
                  Tech<span className="text-primary">Jobs</span>
                </div>
                <div className="text-[11px] text-slate-400">IT Center Karyera</div>
              </div>
            </Link>
            <p className="text-sm font-semibold text-primary">{slogan}</p>
          </div>

          {/* Contact: Phone & Telegram Admin */}
          <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-4">
            <a
              href={`tel:${phone.replace(/ /g, "")}`}
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-bold text-white transition-colors"
            >
              <Phone className="size-4 text-primary" />
              <span>{phone}</span>
            </a>

            <a
              href={supportTgHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#229ED9]/15 hover:bg-[#229ED9]/25 border border-[#229ED9]/30 text-sm font-bold text-sky-300 transition-colors"
            >
              <Send className="size-4" />
              <span>TG Admin: {supportTgLabel}</span>
            </a>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-primary transition-colors"
            >
              Asosiy sayt <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>© 2026 IT Center Surxondaryo • TechJobs</span>
          <span>Ish topish va IT mutaxassislarni tanlash platformasi</span>
        </div>
      </div>
    </footer>
  );
}
