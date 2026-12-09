"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Type,
  BookOpen,
  Users,
  LogOut,
  Settings,
  Star,
  UserPlus,
  ExternalLink,
  Loader2,
  Newspaper,
  Menu,
  X,
  Briefcase,
  Building2,
  FileCheck2,
  BarChart3,
  Code2,
  ChevronDown,
} from "lucide-react";
import { API_BASE_URL, clearAdminSession, getAdminToken } from "@/lib/api";
import { useSiteData } from "@/context/SiteContext";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { getSettingImage } = useSiteData();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const logoSrc = getSettingImage("site_logo", "/logo.jpg");

  useEffect(() => {
    queueMicrotask(() => setMobileNavOpen(false));
  }, [pathname]);

  useEffect(() => {
    if (pathname === "/admin/login") return;

    const verifyToken = async () => {
      const token = getAdminToken();
      if (!token) {
        router.replace("/admin/login");
        return;
      }

      try {
        const res = await fetch(`${API_BASE_URL}/api/admin/me`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (!res.ok) {
          clearAdminSession();
          return;
        }
        setIsAuthenticated(true);
      } catch {
        router.replace("/admin/login");
      }
    };

    verifyToken();
  }, [pathname, router]);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 gap-3 text-gray-600 font-medium">
        <Loader2 className="size-5 animate-spin text-primary" />
        Tekşirilmoqda...
      </div>
    );
  }

  const handleLogout = () => {
    clearAdminSession();
  };

  const activeArea: "site" | "jobs" = pathname.startsWith("/admin/jobs")
    ? "jobs"
    : "site";

  const handleAreaChange = (area: "site" | "jobs") => {
    if (area === "jobs") {
      router.push("/admin/jobs");
    } else {
      router.push("/admin");
    }
  };

  const siteNavItems = [
    { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/admin/settings", icon: Settings, label: "Sozlamalar & Rasmlar" },
    { href: "/admin/content", icon: Type, label: "Matnlar" },
    { href: "/admin/courses", icon: BookOpen, label: "Kurslar" },
    { href: "/admin/mentors", icon: Users, label: "Mentorlar" },
    { href: "/admin/blog", icon: Newspaper, label: "Blog & Tadbirlar" },
    { href: "/admin/testimonials", icon: Star, label: "Odzivlar" },
    { href: "/admin/leads", icon: UserPlus, label: "Mijozlar (Arizalar)" },
  ];

  const jobsNavItems = [
    { href: "/admin/jobs", icon: BarChart3, label: "Statistika & Sozlama" },
    { href: "/admin/jobs/vacancies", icon: Briefcase, label: "Vakansiyalar" },
    { href: "/admin/jobs/developers", icon: Code2, label: "Dasturçilar (CV)" },
    { href: "/admin/jobs/employers", icon: Building2, label: "Iş beruvçilar" },
    { href: "/admin/jobs/applications", icon: FileCheck2, label: "Kelgan arizalar" },
  ];

  const navItems = activeArea === "jobs" ? jobsNavItems : siteNavItems;
  const previewHref = activeArea === "jobs" ? "/jobs" : "/";
  const previewTitle =
    activeArea === "jobs" ? "Study Jobs portalini oçiş" : "Saytni köriş";

  const AreaSelectControl = (
    <div className="space-y-1.5">
      <label className="block text-[10px] font-extrabold uppercase tracking-wider text-gray-400">
        Boşqaruv bölimi
      </label>
      <div className="relative">
        <select
          aria-label="Admin boşqaruv bölimini tanlaş"
          value={activeArea}
          onChange={(e) => handleAreaChange(e.target.value as "site" | "jobs")}
          className={`w-full appearance-none rounded-xl border px-3.5 py-2.5 pr-9 text-xs font-extrabold outline-none transition-colors cursor-pointer ${
            activeArea === "jobs"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800 focus:border-emerald-500"
              : "bg-primary/5 border-primary/25 text-primary focus:border-primary"
          }`}
        >
          <option value="site">Asosiy Sayt (IT Center)</option>
          <option value="jobs">Study Jobs (Job Portal)</option>
        </select>
        <ChevronDown className="size-4 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      {/* Mobile / Tablet Topbar */}
      <header className="lg:hidden sticky top-0 z-40 bg-white border-b border-gray-200 px-4 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={activeArea === "jobs" ? "/Jobs_logo.png" : logoSrc}
            alt="Logo"
            onError={(e) => {
              const fallback = activeArea === "jobs" ? "/Jobs_logo.png" : "/logo.jpg";
              if (!e.currentTarget.src.endsWith(fallback)) {
                e.currentTarget.src = fallback;
              }
            }}
            className="h-9 w-auto rounded-lg object-contain border border-gray-200 bg-white px-1 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-sm font-black text-primary truncate">
              {activeArea === "jobs" ? "Study Jobs Admin" : "IT Center"}
            </div>
            <div className="text-[11px] text-gray-400 font-medium">
              {activeArea === "jobs" ? "Karyera Portali" : "Sayt Admin Panel"}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <select
            aria-label="Bölim"
            value={activeArea}
            onChange={(e) => handleAreaChange(e.target.value as "site" | "jobs")}
            className="h-9 rounded-lg border border-gray-200 bg-gray-50 px-2.5 text-xs font-bold text-gray-700 outline-none"
          >
            <option value="site">Sayt</option>
            <option value="jobs">Job</option>
          </select>
          <Link
            href={previewHref}
            target="_blank"
            className="p-2 rounded-lg text-gray-500 hover:text-primary hover:bg-gray-100"
            title={previewTitle}
          >
            <ExternalLink className="size-4.5" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            className="p-2 rounded-lg text-gray-700 hover:bg-gray-100 border border-gray-200"
            aria-label="Menyu"
          >
            {mobileNavOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="lg:hidden fixed inset-x-0 top-16 z-30 bg-white border-b border-gray-200 shadow-xl p-4 max-h-[calc(100vh-4rem)] overflow-y-auto space-y-4">
          {AreaSelectControl}
          <nav className="space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-colors ${
                  pathname === item.href
                    ? "bg-primary/10 text-primary font-bold"
                    : "text-gray-600 hover:bg-gray-100 font-medium"
                }`}
              >
                <item.icon className="size-4.5 shrink-0" />
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="pt-3 mt-3 border-t border-gray-100">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 w-full text-left text-red-600 hover:bg-red-50 rounded-xl font-semibold text-sm"
            >
              <LogOut className="size-4.5" />
              Çiqiş
            </button>
          </div>
        </div>
      )}

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen w-72 bg-white border-r border-gray-200 flex-col shrink-0">
        <div className="p-5 border-b border-gray-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={activeArea === "jobs" ? "/Jobs_logo.png" : logoSrc}
              alt="Logo"
              onError={(e) => {
                const fallback = activeArea === "jobs" ? "/Jobs_logo.png" : "/logo.jpg";
                if (!e.currentTarget.src.endsWith(fallback)) {
                  e.currentTarget.src = fallback;
                }
              }}
              className="h-10 w-auto rounded-xl object-contain border border-gray-200 bg-white px-1 shrink-0"
            />
            <div className="min-w-0">
              <h1 className="text-lg font-black text-primary tracking-tight truncate">
                {activeArea === "jobs" ? "Study Jobs" : "IT Center"}
              </h1>
              <p className="text-[11px] text-gray-400 font-medium">
                {activeArea === "jobs" ? "Job Admin Panel" : "Sayt Admin Panel"}
              </p>
            </div>
          </div>
          <Link
            href={previewHref}
            target="_blank"
            className="p-2 rounded-lg text-gray-400 hover:text-primary hover:bg-primary/10 transition-colors"
            title={previewTitle}
          >
            <ExternalLink className="size-4" />
          </Link>
        </div>

        {/* Select Workspace Switcher (Sayt vs Job) */}
        <div className="px-4 pt-4 pb-3 border-b border-gray-100">
          {AreaSelectControl}
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-wider text-gray-400">
            {activeArea === "jobs" ? "Study Jobs menyusi" : "Asosiy sayt menyusi"}
          </div>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-colors text-sm ${
                pathname === item.href
                  ? "bg-primary/10 text-primary font-bold"
                  : "text-gray-600 hover:bg-gray-100 font-medium"
              }`}
            >
              <item.icon className="size-4.5 shrink-0" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-200 space-y-2">
          <button
            type="button"
            onClick={() => handleAreaChange(activeArea === "jobs" ? "site" : "jobs")}
            className="w-full px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200/70 text-gray-700 font-bold text-xs flex items-center justify-between transition-colors"
          >
            <span>
              {activeArea === "jobs"
                ? "Asosiy Sayt bölimiga ötiş"
                : "Study Jobs bölimiga ötiş"}
            </span>
            <span>→</span>
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 w-full text-left text-red-600 hover:bg-red-50 rounded-xl font-semibold transition-colors text-sm"
          >
            <LogOut className="size-4.5" />
            Çiqiş
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
