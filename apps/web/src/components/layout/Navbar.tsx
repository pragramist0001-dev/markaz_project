"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Users,
  MapPin,
  Moon,
  Sun,
  Globe,
  Menu,
  X,
  Phone,
  ArrowRight,
  Briefcase,
  ExternalLink,
  Snowflake,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteContext";
import { SantaHat } from "@/components/SantaHat";

const getNavLinks = (t: (key: string) => string) => [
  { href: "/", label: t("nav_home") },
  { href: "/courses", label: t("nav_courses"), icon: BookOpen },
  { href: "/mentors", label: t("nav_mentors"), icon: Users },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: t("nav_about"), icon: MapPin },
  { href: "/contact", label: t("nav_contact"), icon: Phone },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang, t } = useLanguage();
  const { getSetting, getSettingImage } = useSiteData();
  const [isDark, setIsDark] = useState(false);
  const [snowOn, setSnowOn] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const logoHoldTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const logoHeldRef = useRef(false);

  const navLinks = getNavLinks(t);
  const logoSrc = getSettingImage("site_logo", "/logo.jpg");
  const phone = getSetting("site_phone");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);

    queueMicrotask(() => {
      const savedTheme = localStorage.getItem("app_theme");
      if (savedTheme === "dark") {
        document.documentElement.classList.add("dark");
        setIsDark(true);
      }

      const savedSnow = localStorage.getItem("itc_snow");
      if (savedSnow === "off") {
        setSnowOn(false);
      }
    });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleSnow = () => {
    const next = !snowOn;
    setSnowOn(next);
    try {
      localStorage.setItem("itc_snow", next ? "on" : "off");
      window.dispatchEvent(new CustomEvent("itc-snow-toggle", { detail: next }));
    } catch {}
  };

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("app_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("app_theme", "light");
    }
  };

  const startLogoHold = () => {
    // Inside React Native WebView, native bridge handles 700ms long-press without double navigation
    if (typeof window !== "undefined" && "ReactNativeWebView" in window) return;
    logoHeldRef.current = false;
    if (logoHoldTimerRef.current) clearTimeout(logoHoldTimerRef.current);
    logoHoldTimerRef.current = setTimeout(() => {
      logoHeldRef.current = true;
      router.push("/admin");
    }, 700);
  };

  const cancelLogoHold = () => {
    if (logoHoldTimerRef.current) {
      clearTimeout(logoHoldTimerRef.current);
      logoHoldTimerRef.current = null;
    }
  };

  return (
    <>
      <header
        className={`h-20 sm:h-24 flex items-center sticky top-0 z-50 transition-colors duration-200 border-b ${
          scrolled
            ? "bg-background/95 border-border shadow-sm"
            : "bg-background/90 border-border/50"
        }`}
      >
        <div className="container mx-auto px-4 lg:px-8 flex items-center justify-between gap-3 sm:gap-4">
          {/* Left: Logo (long-press 700ms opens Admin panel) */}
          <Link
            className="relative inline-flex items-center gap-2 shrink-0 py-1 select-none"
            href="/"
            onPointerDown={startLogoHold}
            onPointerUp={cancelLogoHold}
            onPointerCancel={cancelLogoHold}
            onPointerLeave={cancelLogoHold}
            onContextMenu={(e) => e.preventDefault()}
            onClick={(e) => {
              if (logoHeldRef.current) {
                e.preventDefault();
                logoHeldRef.current = false;
              }
            }}
          >
            <SantaHat className="absolute -top-3.5 -right-2.5 sm:-top-5 sm:-right-4 w-11 h-10 sm:w-16 sm:h-14 rotate-12 z-10" />
            <img
              src={logoSrc}
              alt="IT Center Surxondaryo"
              onError={(e) => {
                if (!e.currentTarget.src.endsWith("/logo.jpg")) {
                  e.currentTarget.src = "/logo.jpg";
                }
              }}
              className="h-12 sm:h-16 md:h-20 w-auto max-w-[138px] sm:max-w-[230px] object-contain rounded-xl"
            />
          </Link>

          {/* Center: Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 bg-secondary/50 p-1.5 rounded-2xl border border-border/50">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                    active
                      ? "bg-background text-primary shadow-sm"
                      : "text-muted-foreground hover:text-foreground hover:bg-background/60"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/jobs"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl text-sm font-bold text-primary bg-primary/10 hover:bg-primary hover:text-primary-foreground transition-all inline-flex items-center gap-1.5"
            >
              <Briefcase className="size-3.5" />
              <span>Study Jobs</span>
              <ExternalLink className="size-3 opacity-75" />
            </Link>
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {/* Phone Quick Link */}
            <a
              href={`tel:${phone.replace(/ /g, "")}`}
              className="hidden xl:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-bold text-foreground hover:text-primary hover:bg-secondary/70 transition-colors"
            >
              <Phone className="size-4 text-primary" />
              <span>{phone}</span>
            </a>

            {/* Language Selector */}
            <div className="relative group hidden sm:block">
              <button className="flex items-center gap-1.5 text-sm font-bold cursor-pointer px-3 py-2 rounded-xl hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground uppercase">
                <Globe className="size-4" />
                <span>{lang}</span>
              </button>
              <div className="absolute right-0 top-full mt-2 bg-background border border-border rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all w-36 overflow-hidden z-50">
                <button
                  onClick={() => setLang("uz")}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-secondary font-semibold transition-colors ${
                    lang === "uz" ? "text-primary bg-primary/5" : ""
                  }`}
                >
                  {t("lang_uz")}
                </button>
                <button
                  onClick={() => setLang("ru")}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-secondary font-semibold transition-colors ${
                    lang === "ru" ? "text-primary bg-primary/5" : ""
                  }`}
                >
                  {t("lang_ru")}
                </button>
                <button
                  onClick={() => setLang("en")}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-secondary font-semibold transition-colors ${
                    lang === "en" ? "text-primary bg-primary/5" : ""
                  }`}
                >
                  {t("lang_en")}
                </button>
              </div>
            </div>

            {/* Winter Snow Toggle */}
            <button
              type="button"
              onClick={toggleSnow}
              aria-label={snowOn ? "Qor effektini öçiriş" : "Qor effektini yoqiş"}
              title={snowOn ? "Qor effekti yoqilgan" : "Qor effekti öçirilgan"}
              className={`p-2.5 rounded-xl transition-colors border ${
                snowOn
                  ? "bg-sky-500/10 text-sky-600 dark:text-sky-300 border-sky-400/30 hover:bg-sky-500/20"
                  : "hover:bg-secondary text-muted-foreground hover:text-foreground border-border/50"
              }`}
            >
              <Snowflake className="size-4.5" />
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              aria-label="Mavzuni almaştiriş"
              className="p-2.5 rounded-xl hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground border border-border/50"
            >
              {isDark ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
            </button>

            {/* CTA Button */}
            <Link
              href="/#contact-form"
              className="hidden sm:inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-primary text-primary-foreground text-sm font-bold shadow-md shadow-primary/25 hover:bg-primary/90 hover:-translate-y-0.5 transition-all"
            >
              {t("cta_enroll")} <ArrowRight className="size-4" />
            </Link>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2.5 rounded-xl hover:bg-secondary transition-colors border border-border/50"
              aria-label="Menyu"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-x-0 top-20 sm:top-24 z-40 bg-background/95 backdrop-blur-xl border-b border-border shadow-xl p-4 sm:p-5 max-h-[calc(100vh-5rem)] overflow-y-auto">
          <nav className="flex flex-col gap-1.5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`px-4 py-3 rounded-xl text-base font-bold transition-all ${
                  pathname === link.href
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/80"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/jobs"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="px-4 py-3 rounded-xl text-base font-bold text-primary bg-primary/10 inline-flex items-center justify-between"
            >
              <span className="inline-flex items-center gap-2">
                <Briefcase className="size-4" /> Study Jobs (Iş & CV)
              </span>
              <ExternalLink className="size-4" />
            </Link>

            <div className="flex items-center justify-between pt-3 mt-2 border-t border-border">
              <div className="flex gap-1.5">
                {(["uz", "ru", "en"] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => setLang(l)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase ${
                      lang === l ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <a
                href={`tel:${phone.replace(/ /g, "")}`}
                className="text-sm font-bold text-primary flex items-center gap-1.5"
              >
                <Phone className="size-4" /> {phone}
              </a>
            </div>

            <Link
              href="/#contact-form"
              onClick={() => setMobileOpen(false)}
              className="mt-3 flex items-center justify-center gap-2 h-12 rounded-xl bg-primary text-primary-foreground text-base font-bold"
            >
              {t("cta_enroll")} <ArrowRight className="size-4" />
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}
