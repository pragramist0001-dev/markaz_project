"use client";

import React from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, ArrowRight, Code, Monitor, Server, Smartphone, BookOpen } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteContext";
import { CertificatePreview } from "@/components/CertificatePreview";

const TelegramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M21.5 2L2 10.5l7 3.5 12.5-12-9 13.5v5l4.5-5 5 5 2.5-18z" />
  </svg>
);

const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const YoutubeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
  </svg>
);

export function Footer() {
  const { t } = useLanguage();
  const { courses, getSetting, getSettingImage } = useSiteData();

  const logoSrc = getSettingImage("site_logo", "/logo.jpg");
  const certSrc = getSettingImage("certificate_image", "/certificate.png");
  const slogan = getSetting("site_slogan");
  const phone = getSetting("site_phone");
  const address = getSetting("site_address");
  const email = getSetting("site_email");
  const tgUrl = getSetting("social_telegram");
  const igUrl = getSetting("social_instagram");
  const ytUrl = getSetting("social_youtube");
  const supportTgRaw = getSetting("support_telegram");
  const supportTgHref = supportTgRaw.startsWith("http")
    ? supportTgRaw
    : `https://t.me/${supportTgRaw.replace(/^@/, "")}`;
  const supportTgLabel = supportTgRaw.startsWith("http")
    ? "@" + supportTgRaw.split("/").filter(Boolean).pop()
    : supportTgRaw.startsWith("@")
    ? supportTgRaw
    : `@${supportTgRaw}`;

  const footerLinks = {
    kurslar: courses.slice(0, 8).map((c) => ({
      label: c.name,
      href: `/courses/${c.id}`,
    })),
    markaz: [
      { label: t("nav_courses"), href: "/courses" },
      { label: "Blog va Tadbirlar", href: "/blog" },
      { label: "Study Jobs (Iş & Rezyume)", href: "/jobs" },
      { label: t("nav_about"), href: "/about" },
      { label: t("nav_mentors"), href: "/mentors" },
      { label: t("nav_contact"), href: "/contact" },
    ],
  };

  return (
    <footer className="bg-[#081A45] dark:bg-[#050811] text-slate-100 relative overflow-hidden border-t border-white/10">
      {/* Subtle floating icons */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] overflow-hidden">
        <Code className="absolute top-[15%] left-[10%] size-24" />
        <Monitor className="absolute top-[40%] right-[10%] size-32" />
        <Server className="absolute bottom-[10%] left-[20%] size-28" />
        <Smartphone className="absolute top-[10%] left-[45%] size-20" />
        <BookOpen className="absolute bottom-[20%] right-[30%] size-24" />
      </div>

      {/* Main footer */}
      <div className="container mx-auto px-4 lg:px-8 py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link
              href="/"
              className="inline-block mb-4 bg-white/5 p-2 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors"
            >
              <img
                src={logoSrc}
                alt="IT Center Surxondaryo"
                onError={(e) => {
                  if (!e.currentTarget.src.endsWith("/logo.jpg")) {
                    e.currentTarget.src = "/logo.jpg";
                  }
                }}
                className="h-16 md:h-20 w-auto object-contain rounded-xl"
              />
            </Link>
            {slogan && (
              <p className="text-primary font-bold text-base md:text-lg mb-2 max-w-md">
                {slogan}
              </p>
            )}
            <p className="text-slate-400 text-sm md:text-base leading-relaxed mb-6 max-w-sm">
              {t("footer_desc")}
            </p>
            <div className="space-y-3.5">
              <a
                href={`tel:${phone.replace(/ /g, "")}`}
                className="flex items-center gap-3 text-sm md:text-base font-semibold text-slate-200 hover:text-primary transition-colors"
              >
                <Phone className="size-4.5 text-primary shrink-0" />
                <span>{phone}</span>
              </a>
              <a
                href={supportTgHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm md:text-base font-semibold text-slate-200 hover:text-primary transition-colors"
              >
                <TelegramIcon className="size-4.5 text-primary shrink-0" />
                <span>Telegram Admin: {supportTgLabel}</span>
              </a>
              <div className="flex items-start gap-3 text-sm md:text-base font-medium text-slate-300">
                <MapPin className="size-4.5 text-primary shrink-0 mt-0.5" />
                <span>{address}</span>
              </div>
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-3 text-sm md:text-base font-medium text-slate-200 hover:text-primary transition-colors"
              >
                <Mail className="size-4.5 text-primary shrink-0" />
                {email}
              </a>
            </div>
          </div>

          {/* Kurslar */}
          <div>
            <h4 className="font-bold text-white mb-5 uppercase text-xs tracking-widest">
              {t("footer_col_1")}
            </h4>
            <ul className="space-y-3">
              {footerLinks.kurslar.map((link, i) => (
                <li key={i}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-primary text-sm font-medium transition-colors flex items-center gap-2 group"
                  >
                    <ArrowRight className="size-3.5 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Markaz + Socials + Certificate */}
          <div>
            <h4 className="font-bold text-white mb-5 uppercase text-xs tracking-widest">
              {t("footer_col_2")}
            </h4>
            <ul className="space-y-3">
              {footerLinks.markaz.map((link, i) => (
                <li key={i}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-primary text-sm font-medium transition-colors flex items-center gap-2 group"
                  >
                    <ArrowRight className="size-3.5 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <h4 className="font-bold text-white mb-4 uppercase text-xs tracking-widest">
                {t("footer_col_3")}
              </h4>
              <div className="flex gap-2.5 mb-7">
                {[
                  { icon: TelegramIcon, href: tgUrl, label: "Telegram" },
                  { icon: InstagramIcon, href: igUrl, label: "Instagram" },
                  { icon: YoutubeIcon, href: ytUrl, label: "YouTube" },
                ].map((s, i) => (
                  <a
                    key={i}
                    href={s.href || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="size-10 rounded-xl bg-white/10 hover:bg-primary flex items-center justify-center text-slate-200 hover:text-white transition-all"
                  >
                    <s.icon className="size-4.5" />
                  </a>
                ))}
              </div>

              <h4 className="font-bold text-white mb-3 uppercase text-xs tracking-widest">
                Sertifikat
              </h4>
              <CertificatePreview
                src={certSrc}
                alt="IT Center Sertifikat"
                className="border border-white/15 rounded-xl max-w-[220px]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-400 text-xs sm:text-sm font-medium">
            {t("footer_rights")}
          </p>
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-bold text-sky-200">
              ❄️ Qişki mavsum • Yangi yil bilan!
            </span>
            <Link
              href="/about"
              className="text-slate-400 hover:text-primary text-xs sm:text-sm font-medium transition-colors"
            >
              {t("footer_privacy")}
            </Link>
            <Link
              href="/contact"
              className="text-slate-400 hover:text-primary text-xs sm:text-sm font-medium transition-colors"
            >
              {t("footer_terms")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
