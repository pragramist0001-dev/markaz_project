"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  User,
  Building2,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  Globe,
  Snowflake,
} from "lucide-react";
import {
  clearPortalSession,
  getPortalToken,
} from "@/lib/portalApi";
import { API_BASE_URL } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { JOBS_TEXT } from "@/lib/jobsI18n";
import { SantaHat } from "@/components/SantaHat";

interface JobsHeaderProps {
  activeTab?: "vacancies" | "developers";
  onSelectTab?: (tab: "vacancies" | "developers") => void;
}

export function JobsHeader({ activeTab, onSelectTab }: JobsHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang } = useLanguage();
  const jt = JOBS_TEXT[lang] || JOBS_TEXT.uz;

  const [user, setUser] = useState<any>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(true);

  const handleTabNav = (tab: "vacancies" | "developers") => {
    setMobileOpen(false);
    if (onSelectTab && pathname === "/jobs") {
      onSelectTab(tab);
    } else {
      router.push(`/jobs?tab=${tab}#portal-catalog`);
    }
  };

  useEffect(() => {
    queueMicrotask(() => {
      const savedTheme = localStorage.getItem("app_theme");
      if (savedTheme === "dark") {
        document.documentElement.classList.add("dark");
        setIsDark(true);
      }
      setSnowEnabled(localStorage.getItem("itc_snow") !== "off");
    });
  }, []);

  useEffect(() => {
    const token = getPortalToken();
    if (!token) {
      queueMicrotask(() => setUser(null));
      return;
    }
    fetch(`${API_BASE_URL}/api/jobs-portal/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    })
      .then((r) => {
        if (r.status === 401) {
          clearPortalSession();
          setUser(null);
          return null;
        }
        return r.ok ? r.json() : null;
      })
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => setUser(null));
  }, [pathname]);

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

  const toggleSnow = () => {
    const next = !snowEnabled;
    setSnowEnabled(next);
    localStorage.setItem("itc_snow", next ? "on" : "off");
    window.dispatchEvent(new CustomEvent("itc-snow-toggle", { detail: next }));
  };

  const handleLogout = () => {
    clearPortalSession();
    setUser(null);
    router.push("/jobs");
  };

  const cabinetHref =
    user?.role === "employer" ? "/jobs/employer" : "/jobs/developer";

  return (
    <header className="sticky top-0 z-40 bg-background/95 border-b border-border">
      {/* Qişki mavsum • Yangi yil bezak çiziği */}
      <div className="h-[2px] w-full bg-gradient-to-r from-sky-400/70 via-primary to-amber-300/80 dark:from-cyan-400/70 dark:via-sky-300 dark:to-amber-300/80" />
      <div className="container mx-auto px-4 lg:px-8 h-18 flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 lg:gap-6">
          <Link
            href="/jobs"
            className="relative flex items-center gap-2.5 shrink-0 bg-white px-2.5 py-1 rounded-xl border border-border/70 shadow-sm hover:opacity-95 transition-opacity"
          >
            <SantaHat className="absolute -top-3.5 -right-3 w-11 h-10 rotate-12 z-10" />
            <img
              src="/Jobs_logo.png"
              alt="Study Jobs"
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleTabNav("vacancies")}
              className={`px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${
                pathname === "/jobs" && activeTab === "vacancies"
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              {jt.navFindJob}
            </button>
            <button
              type="button"
              onClick={() => handleTabNav("developers")}
              className={`px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${
                pathname === "/jobs" && activeTab === "developers"
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              {jt.navFindTalent}
            </button>
            <Link
              href="/"
              className="px-3.5 py-2 rounded-lg text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="size-3.5" /> {jt.navBackToCenter}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <div className="relative group hidden sm:block">
            <button
              type="button"
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl border border-border hover:bg-secondary transition-colors text-foreground uppercase"
            >
              <Globe className="size-4 text-primary" />
              <span>{lang}</span>
            </button>
            <div className="absolute right-0 top-full mt-1.5 bg-card border border-border rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all w-32 overflow-hidden z-50">
              {[
                { code: "uz" as const, label: "Özbekça" },
                { code: "ru" as const, label: "Русский" },
                { code: "en" as const, label: "English" },
              ].map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  className={`w-full text-left px-3.5 py-2 text-xs font-bold hover:bg-secondary transition-colors ${
                    lang === l.code ? "text-primary bg-primary/5" : "text-foreground"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Qor yog'işini yoqiş/öçiriş */}
          <button
            type="button"
            onClick={toggleSnow}
            aria-label={snowEnabled ? "Qor effektini öçiriş" : "Qor effektini yoqiş"}
            title={snowEnabled ? "Qişki qor: yoqilgan" : "Qişki qor: öçirilgan"}
            className={`p-2.5 rounded-xl border transition-colors ${
              snowEnabled
                ? "border-sky-400/40 bg-sky-500/10 text-sky-600 dark:text-cyan-300"
                : "border-border text-muted-foreground hover:bg-secondary"
            }`}
          >
            <Snowflake className="size-4" />
          </button>

          {/* Dark/Light Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Mavzuni almaştiriş"
            className="p-2.5 rounded-xl border border-border hover:bg-secondary transition-colors text-foreground"
          >
            {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <Link
                  href={cabinetHref}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 transition-colors"
                >
                  {user.role === "employer" ? (
                    <Building2 className="size-4" />
                  ) : (
                    <User className="size-4" />
                  )}
                  <span>
                    {jt.cabinet}: {user.fullName?.split(" ")[0]}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2.5 rounded-xl border border-border text-muted-foreground hover:text-red-600 hover:bg-red-500/10 transition-colors"
                  title={jt.logout}
                >
                  <LogOut className="size-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/jobs/auth?mode=login"
                  className="px-3.5 py-2 rounded-xl text-sm font-bold text-foreground hover:bg-secondary transition-colors"
                >
                  {jt.login}
                </Link>
                <Link
                  href="/jobs/auth?mode=register"
                  className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 transition-colors"
                >
                  {jt.register}
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl border border-border text-foreground"
            aria-label="Menyu"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-border bg-background p-4 space-y-2">
          <button
            type="button"
            onClick={() => handleTabNav("vacancies")}
            className={`w-full text-left block px-4 py-2.5 rounded-xl text-sm font-bold ${
              pathname === "/jobs" && activeTab === "vacancies"
                ? "bg-primary/10 text-primary"
                : "bg-secondary/60 text-foreground"
            }`}
          >
            {jt.navFindJob}
          </button>
          <button
            type="button"
            onClick={() => handleTabNav("developers")}
            className={`w-full text-left block px-4 py-2.5 rounded-xl text-sm font-bold ${
              pathname === "/jobs" && activeTab === "developers"
                ? "bg-primary/10 text-primary"
                : "bg-secondary/60 text-foreground"
            }`}
          >
            {jt.navFindTalent}
          </button>
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="block px-4 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground"
          >
            ← {jt.navBackToCenter}
          </Link>

          <div className="flex items-center gap-1.5 pt-2">
            {(["uz", "ru", "en"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase ${
                  lang === l ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          {user ? (
            <div className="flex gap-2 pt-2 border-t border-border">
              <Link
                href={cabinetHref}
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold"
              >
                {jt.cabinet}
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="px-4 py-2.5 rounded-xl bg-red-500/10 text-red-500 text-sm font-bold"
              >
                {jt.logout}
              </button>
            </div>
          ) : (
            <div className="flex gap-2 pt-2 border-t border-border">
              <Link
                href="/jobs/auth?mode=login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl border border-border text-sm font-bold"
              >
                {jt.login}
              </Link>
              <Link
                href="/jobs/auth?mode=register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold"
              >
                {jt.register}
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
