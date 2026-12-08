"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createPortal } from "react-dom";
import {
  Briefcase,
  Users,
  Search,
  MapPin,
  Building2,
  ArrowRight,
  CheckCircle2,
  Award,
  Loader2,
  X,
  Send,
  Code2,
  SlidersHorizontal,
  RotateCcw,
  Phone,
  Globe,
  Mail,
} from "lucide-react";
import { API_BASE_URL, resolveImageUrl } from "@/lib/api";
import { getPortalToken, portalFetch, safeJsonParse } from "@/lib/portalApi";
import { JobsHeader } from "@/components/jobs/JobsHeader";
import { JobsFooter } from "@/components/jobs/JobsFooter";
import { DeveloperCvModal } from "@/components/jobs/DeveloperCvModal";
import { useLanguage } from "@/context/LanguageContext";
import { useSiteData } from "@/context/SiteContext";
import { JOBS_TEXT } from "@/lib/jobsI18n";

const QUICK_SKILLS = ["React", "Next.js", "Node.js", "Flutter", "TypeScript", "Figma", "Python"];

function TechJobsPortalInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang } = useLanguage();
  const { settings, getSetting } = useSiteData();
  const jt = JOBS_TEXT[lang] || JOBS_TEXT.uz;

  const urlTab = searchParams.get("tab") === "developers" ? "developers" : "vacancies";
  const [activeTab, setActiveTab] = useState<"vacancies" | "developers">(urlTab);

  useEffect(() => {
    queueMicrotask(() => setActiveTab(urlTab));
    if (searchParams.get("tab")) {
      const el = document.getElementById("portal-catalog");
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 80);
      }
    }
  }, [urlTab, searchParams]);

  const [vacancies, setVacancies] = useState<any[]>([]);
  const [developers, setDevelopers] = useState<any[]>([]);
  const [appliedMap, setAppliedMap] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("ALL");
  const [levelFilter, setLevelFilter] = useState("ALL");
  const [formatFilter, setFormatFilter] = useState("ALL");
  const [cityFilter, setCityFilter] = useState("ALL");
  const [graduatesOnly, setGraduatesOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Modals
  const [selectedJob, setSelectedJob] = useState<any | null>(null);
  const [selectedDev, setSelectedDev] = useState<any | null>(null);
  const [coverNote, setCoverNote] = useState("");
  const [applying, setApplying] = useState(false);
  const [applyMsg, setApplyMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE_URL}/api/jobs-portal/vacancies`, { cache: "no-store" }),
      fetch(`${API_BASE_URL}/api/jobs-portal/developers`, { cache: "no-store" }),
    ])
      .then(async ([vRes, dRes]) => {
        if (vRes.ok) setVacancies(await vRes.json());
        if (dRes.ok) setDevelopers(await dRes.json());
        setLoading(false);
      })
      .catch(() => setLoading(false));

    if (getPortalToken()) {
      portalFetch("/api/jobs-portal/developer/applications")
        .then(async (res) => {
          if (!res.ok) return;
          const apps = await res.json();
          if (Array.isArray(apps)) {
            const nextMap: Record<number, string> = {};
            apps.forEach((a: any) => {
              if (a?.jobId) nextMap[a.jobId] = a.status || "Kutilmoqda";
            });
            setAppliedMap(nextMap);
          }
        })
        .catch(() => {});
    }
  }, []);

  const categories = useMemo(() => {
    return Array.from(new Set(vacancies.map((v) => v.category).filter(Boolean)));
  }, [vacancies]);

  const uniqueCompaniesCount = useMemo(() => {
    return new Set(vacancies.map((v) => v.employerId).filter(Boolean)).size;
  }, [vacancies]);

  const quickSkills = useMemo(() => {
    const raw = getSetting("jobs_featured_skills");
    const parsed = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return parsed.length > 0 ? parsed : QUICK_SKILLS;
  }, [getSetting]);

  const showStatsBar = getSetting("jobs_show_stats") !== "false";
  const heroBadgeText = settings.jobs_hero_badge?.trim() || jt.heroBadge;
  const heroTitleText = settings.jobs_hero_title?.trim() || jt.heroTitle;
  const heroDescText = settings.jobs_hero_desc?.trim() || jt.heroDesc;

  const statCards = [
    {
      value: settings.jobs_stat_1_value?.trim() || String(vacancies.length),
      label: getSetting("jobs_stat_1_label"),
    },
    {
      value: settings.jobs_stat_2_value?.trim() || String(developers.length),
      label: getSetting("jobs_stat_2_label"),
    },
    {
      value: settings.jobs_stat_3_value?.trim() || String(uniqueCompaniesCount),
      label: getSetting("jobs_stat_3_label"),
    },
    {
      value: settings.jobs_stat_4_value?.trim() || getSetting("jobs_stat_4_value"),
      label: getSetting("jobs_stat_4_label"),
    },
  ];

  const cities = useMemo(() => {
    const list =
      activeTab === "vacancies"
        ? vacancies.map((v) => v.city)
        : developers.map((d) => d.city);
    return Array.from(new Set(list.filter(Boolean)));
  }, [activeTab, vacancies, developers]);

  const resetAllFilters = () => {
    setSearch("");
    setCatFilter("ALL");
    setLevelFilter("ALL");
    setFormatFilter("ALL");
    setCityFilter("ALL");
    setGraduatesOnly(false);
  };

  const activeFilterCount =
    (catFilter !== "ALL" ? 1 : 0) +
    (levelFilter !== "ALL" ? 1 : 0) +
    (formatFilter !== "ALL" ? 1 : 0) +
    (cityFilter !== "ALL" ? 1 : 0) +
    (graduatesOnly ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const filteredVacancies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vacancies.filter((v) => {
      const reqs = safeJsonParse<string[]>(v.requirements, []).join(" ").toLowerCase();
      const matchSearch =
        !q ||
        v.title?.toLowerCase().includes(q) ||
        v.employer?.companyName?.toLowerCase().includes(q) ||
        v.description?.toLowerCase().includes(q) ||
        reqs.includes(q);
      const matchCat = catFilter === "ALL" || v.category === catFilter;
      const matchLevel = levelFilter === "ALL" || v.level === levelFilter;
      const matchFormat =
        formatFilter === "ALL" ||
        (v.workFormat || "").toLowerCase().includes(formatFilter.toLowerCase());
      const matchCity = cityFilter === "ALL" || v.city === cityFilter;
      return matchSearch && matchCat && matchLevel && matchFormat && matchCity;
    });
  }, [vacancies, search, catFilter, levelFilter, formatFilter, cityFilter]);

  const filteredDevelopers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return developers.filter((d) => {
      const skills = safeJsonParse<string[]>(d.skills, []).join(" ").toLowerCase();
      const matchSearch =
        !q ||
        d.user?.fullName?.toLowerCase().includes(q) ||
        d.title?.toLowerCase().includes(q) ||
        skills.includes(q);
      const matchLevel = levelFilter === "ALL" || d.level === levelFilter;
      const matchFormat =
        formatFilter === "ALL" ||
        (d.format || "").toLowerCase().includes(formatFilter.toLowerCase());
      const matchCity = cityFilter === "ALL" || d.city === cityFilter;
      const matchGrad = !graduatesOnly || d.isGraduate;
      return matchSearch && matchLevel && matchFormat && matchCity && matchGrad;
    });
  }, [developers, search, levelFilter, formatFilter, cityFilter, graduatesOnly]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    if (!getPortalToken()) {
      router.push("/jobs/auth?mode=register&role=developer");
      return;
    }
    setApplying(true);
    setApplyMsg(null);
    try {
      const res = await portalFetch(`/api/jobs-portal/vacancies/${selectedJob.id}/apply`, {
        method: "POST",
        body: JSON.stringify({ coverNote }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Xatolik");
      }
      setApplyMsg({ type: "ok", text: jt.applySuccess });
      setAppliedMap((prev) => ({ ...prev, [selectedJob.id]: "Kutilmoqda" }));
      setCoverNote("");
    } catch (err: any) {
      setApplyMsg({ type: "err", text: err.message });
    } finally {
      setApplying(false);
    }
  };

  const scrollToCatalog = (tab: "vacancies" | "developers") => {
    setActiveTab(tab);
    router.replace(`/jobs?tab=${tab}`, { scroll: false });
    const el = document.getElementById("portal-catalog");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const FiltersBody = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-black text-base text-foreground">{jt.filtersTitle}</h3>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
          >
            <RotateCcw className="size-3" /> {jt.resetFilters}
          </button>
        )}
      </div>

      {/* Category (only Vacancies) */}
      {activeTab === "vacancies" && categories.length > 0 && (
        <div>
          <div className="text-xs font-bold uppercase text-muted-foreground mb-2.5">
            {jt.categoryLabel}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCatFilter("ALL")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                catFilter === "ALL"
                  ? "bg-primary text-white"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {jt.allOption}
            </button>
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCatFilter(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  catFilter === c
                    ? "bg-primary text-white"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Level */}
      <div>
        <div className="text-xs font-bold uppercase text-muted-foreground mb-2.5">
          {jt.levelLabel}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["ALL", "Intern", "Junior", "Middle", "Senior"].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                levelFilter === lvl
                  ? "bg-primary text-white"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {lvl === "ALL" ? jt.allOption : lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Work Format */}
      <div>
        <div className="text-xs font-bold uppercase text-muted-foreground mb-2.5">
          {jt.formatLabel}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["ALL", "Offline", "Online", "Hybrid"].map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setFormatFilter(fmt)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                formatFilter === fmt
                  ? "bg-primary text-white"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {fmt === "ALL" ? jt.allOption : fmt}
            </button>
          ))}
        </div>
      </div>

      {/* City */}
      {cities.length > 0 && (
        <div>
          <label className="block text-xs font-bold uppercase text-muted-foreground mb-2">
            {jt.cityLabel}
          </label>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="w-full h-10 border border-border bg-background rounded-xl px-3 text-xs font-bold outline-none focus:border-primary"
          >
            <option value="ALL">{jt.allOption}</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Graduates Only */}
      {activeTab === "developers" && (
        <label className="flex items-center gap-2.5 text-xs font-bold text-foreground cursor-pointer p-3 rounded-xl bg-secondary/70 border border-border">
          <input
            type="checkbox"
            checked={graduatesOnly}
            onChange={(e) => setGraduatesOnly(e.target.checked)}
            className="accent-primary size-4"
          />
          {jt.graduatesOnly}
        </label>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <JobsHeader activeTab={activeTab} onSelectTab={scrollToCatalog} />

      {/* Hero + Dual Action Cards */}
      <section className="bg-background/60 border-b border-border py-10 lg:py-14">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-3xl mb-8">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider mb-3">
              <span className="size-2 rounded-full bg-primary" /> {heroBadgeText}
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground leading-[1.1] mb-4">
              {heroTitleText}
            </h1>
            <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
              {heroDescText}
            </p>
          </div>

          {showStatsBar && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
              {statCards.map((st, idx) => (
                <div
                  key={idx}
                  className="bg-card border border-border rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4"
                >
                  <div className="text-2xl sm:text-3xl font-black text-primary">
                    {st.value}
                  </div>
                  <div className="text-xs font-bold text-muted-foreground mt-0.5">
                    {st.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Ish topish */}
            <div className="bg-card border border-border rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="size-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <Code2 className="size-5" />
                  </div>
                  <span className="text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    {jt.cardJobBadge}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black mb-2">{jt.cardJobTitle}</h2>
                <p className="text-sm text-muted-foreground mb-6">{jt.cardJobDesc}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => scrollToCatalog("vacancies")}
                  className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold inline-flex items-center gap-2 hover:bg-primary/90 transition-colors"
                >
                  {jt.cardJobBtnPrimary} ({vacancies.length}) <ArrowRight className="size-4" />
                </button>
                <Link
                  href="/jobs/auth?mode=register&role=developer"
                  className="px-5 py-2.5 rounded-xl bg-secondary text-foreground text-sm font-bold hover:bg-secondary/80 transition-colors"
                >
                  {jt.cardJobBtnSecondary}
                </Link>
              </div>
            </div>

            {/* Mutaxassis topish */}
            <div className="bg-slate-950 text-white border border-slate-800 rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="size-11 rounded-xl bg-primary/20 text-primary flex items-center justify-center">
                    <Building2 className="size-5" />
                  </div>
                  <span className="text-xs font-bold text-emerald-300 bg-white/10 px-3 py-1 rounded-full">
                    {jt.cardTalentBadge}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black mb-2">{jt.cardTalentTitle}</h2>
                <p className="text-sm text-slate-300 mb-6">{jt.cardTalentDesc}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => scrollToCatalog("developers")}
                  className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold inline-flex items-center gap-2 hover:bg-primary/90 transition-colors"
                >
                  {jt.cardTalentBtnPrimary} ({developers.length}) <ArrowRight className="size-4" />
                </button>
                <Link
                  href="/jobs/auth?mode=register&role=employer"
                  className="px-5 py-2.5 rounded-xl bg-white/10 text-white text-sm font-bold hover:bg-white/20 transition-colors"
                >
                  {jt.cardTalentBtnSecondary}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Section with Sidebar Filters */}
      <section id="portal-catalog" className="py-10 lg:py-12 flex-1">
        <div className="container mx-auto px-4 lg:px-8">
          {/* Switch Tabs + Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
            <div className="inline-flex bg-card border border-border rounded-xl p-1 self-start">
              <button
                type="button"
                onClick={() => scrollToCatalog("vacancies")}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                  activeTab === "vacancies"
                    ? "bg-primary text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Briefcase className="size-4" /> {jt.tabJobs} ({vacancies.length})
              </button>
              <button
                type="button"
                onClick={() => scrollToCatalog("developers")}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                  activeTab === "developers"
                    ? "bg-primary text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Users className="size-4" /> {jt.tabTalents} ({developers.length})
              </button>
            </div>

            <div className="flex items-center gap-2.5 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-96">
                <Search className="size-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    activeTab === "vacancies"
                      ? jt.searchJobsPlaceholder
                      : jt.searchTalentsPlaceholder
                  }
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-border bg-card text-sm outline-none focus:ring-2 focus:ring-primary/25"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label="Clear search"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card text-sm font-bold shrink-0"
              >
                <SlidersHorizontal className="size-4 text-primary" />
                <span>{jt.mobileFilters}</span>
                {activeFilterCount > 0 && (
                  <span className="size-5 rounded-full bg-primary text-white text-[11px] flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Quick Skills Bar */}
          <div className="flex flex-wrap items-center gap-2 mb-7">
            <span className="text-xs font-bold text-muted-foreground mr-1">
              {jt.quickSkills}:
            </span>
            {quickSkills.map((sk) => {
              const active = search.toLowerCase() === sk.toLowerCase();
              return (
                <button
                  key={sk}
                  type="button"
                  onClick={() => setSearch(active ? "" : sk)}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                    active
                      ? "bg-primary text-white border-primary"
                      : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-primary/40"
                  }`}
                >
                  {sk}
                </button>
              );
            })}
          </div>

          {/* Mobile Collapsible Filter Panel */}
          {mobileFiltersOpen && (
            <div className="lg:hidden bg-card border border-border rounded-2xl p-5 mb-6">
              {FiltersBody}
            </div>
          )}

          {/* Main 2-Column Layout: Sticky Sidebar + Results Grid */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            <aside className="hidden lg:block w-72 shrink-0 bg-card border border-border rounded-2xl p-6 sticky top-24">
              {FiltersBody}
            </aside>

            <div className="flex-1 w-full min-w-0">
              <div className="text-xs font-bold text-muted-foreground mb-4">
                {jt.foundCount}:{" "}
                <span className="text-foreground">
                  {activeTab === "vacancies"
                    ? filteredVacancies.length
                    : filteredDevelopers.length}
                </span>
              </div>

              {loading ? (
                <div className="flex justify-center py-20">
                  <Loader2 className="size-9 text-primary animate-spin" />
                </div>
              ) : activeTab === "vacancies" ? (
                filteredVacancies.length === 0 ? (
                  <div className="bg-card border border-border rounded-2xl p-12 text-center text-muted-foreground space-y-3">
                    <p>{jt.noJobsFound}</p>
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold"
                    >
                      {jt.resetFilters}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredVacancies.map((job) => {
                      const logoUrl = resolveImageUrl(job.employer?.logo);
                      return (
                        <div
                          key={job.id}
                          onClick={() => {
                            setSelectedJob(job);
                            setApplyMsg(null);
                          }}
                          className="group bg-card border border-border rounded-2xl p-5 hover:border-primary/50 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3 mb-3.5">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="size-11 rounded-xl bg-secondary border border-border overflow-hidden flex items-center justify-center shrink-0">
                                  {logoUrl ? (
                                    <img
                                      src={logoUrl}
                                      alt={job.employer?.companyName}
                                      className="w-full h-full object-contain p-1"
                                    />
                                  ) : (
                                    <Building2 className="size-5 text-primary" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-muted-foreground truncate">
                                    {job.employer?.companyName}
                                  </div>
                                  <h3 className="text-base font-extrabold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                                    {job.title}
                                  </h3>
                                </div>
                              </div>
                              <span className="text-[11px] font-bold bg-primary/10 text-primary px-2.5 py-1 rounded-md shrink-0">
                                {job.level}
                              </span>
                            </div>

                            {appliedMap[job.id] && (
                              <div className="mb-2.5 inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 className="size-3.5" />
                                Ariza yuborilgan ({appliedMap[job.id]})
                              </div>
                            )}

                            <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                              {job.description}
                            </p>
                          </div>

                          <div className="pt-3.5 border-t border-border/60 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="size-3.5" /> {job.city}
                              </span>
                              <span className="bg-secondary px-2 py-0.5 rounded-md font-semibold text-foreground">
                                {job.workFormat}
                              </span>
                            </div>
                            <div className="font-black text-sm text-foreground">
                              {job.salary}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : filteredDevelopers.length === 0 ? (
                <div className="bg-card border border-border rounded-2xl p-12 text-center text-muted-foreground space-y-3">
                  <p>{jt.noTalentsFound}</p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold"
                  >
                    {jt.resetFilters}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredDevelopers.map((dev) => {
                    const skills = safeJsonParse<string[]>(dev.skills, []);
                    const avatarUrl = resolveImageUrl(dev.user?.avatar);
                    return (
                      <div
                        key={dev.id}
                        onClick={() => setSelectedDev(dev)}
                        className="group bg-card border border-border rounded-2xl p-5 hover:border-primary/50 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-start gap-3.5 mb-3.5">
                            <div className="size-14 rounded-2xl bg-primary/10 border border-border overflow-hidden flex items-center justify-center shrink-0">
                              {avatarUrl ? (
                                <img
                                  src={avatarUrl}
                                  alt={dev.user?.fullName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-xl font-black text-primary">
                                  {dev.user?.fullName?.[0] || "D"}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <h3 className="font-extrabold text-base text-foreground group-hover:text-primary transition-colors truncate">
                                {dev.user?.fullName}
                              </h3>
                              <p className="text-xs font-bold text-primary truncate">
                                {dev.title}
                              </p>
                              <div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground">
                                <span>{dev.level}</span>
                                <span>•</span>
                                <span>{dev.city}</span>
                                <span>•</span>
                                <span>{dev.format}</span>
                              </div>
                            </div>
                          </div>

                          {dev.isGraduate && (
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-primary/10 text-primary px-2.5 py-1 rounded-md mb-3">
                              <Award className="size-3.5" /> {jt.graduateBadge}
                              {dev.graduateCourse ? ` • ${dev.graduateCourse}` : ""}
                            </div>
                          )}

                          <p className="text-xs text-muted-foreground line-clamp-2 mb-3.5">
                            {dev.bio}
                          </p>

                          {skills.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mb-4">
                              {skills.slice(0, 5).map((s, idx) => (
                                <span
                                  key={idx}
                                  className="text-[11px] font-semibold bg-secondary px-2 py-0.5 rounded-md text-foreground"
                                >
                                  {s}
                                </span>
                              ))}
                              {skills.length > 5 && (
                                <span className="text-[11px] text-muted-foreground">
                                  +{skills.length - 5}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                          <span className="font-bold text-foreground">
                            {dev.expectedSalary || jt.salaryNegotiable}
                          </span>
                          <span className="font-bold text-primary group-hover:underline">
                            {jt.viewCv} →
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Vacancy Detail & Apply Modal */}
      {selectedJob &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setSelectedJob(null)}
            className="fixed inset-0 z-[9998] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-background border border-border rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl"
            >
              <div className="sticky top-0 bg-background/95 backdrop-blur-md border-b border-border px-6 py-4 flex items-center justify-between">
                <span className="text-xs font-bold text-primary uppercase">
                  {selectedJob.employer?.companyName}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="size-9 rounded-xl bg-secondary flex items-center justify-center"
                >
                  <X className="size-4.5" />
                </button>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="text-2xl font-black text-foreground mb-2">
                    {selectedJob.title}
                  </h2>
                  <div className="flex flex-wrap gap-2 text-xs font-bold">
                    <span className="bg-primary/10 text-primary px-3 py-1 rounded-md">
                      {selectedJob.level}
                    </span>
                    <span className="bg-secondary px-3 py-1 rounded-md">
                      {selectedJob.workFormat}
                    </span>
                    <span className="bg-secondary px-3 py-1 rounded-md">
                      {selectedJob.city}
                    </span>
                    <span className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-3 py-1 rounded-md">
                      {selectedJob.salary}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold uppercase text-muted-foreground mb-2">
                    {jt.descriptionLabel}
                  </h3>
                  <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                    {selectedJob.description}
                  </p>
                </div>

                {safeJsonParse<string[]>(selectedJob.requirements, []).length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold uppercase text-muted-foreground mb-2">
                      {jt.requirementsLabel}
                    </h3>
                    <ul className="space-y-1.5 text-sm">
                      {safeJsonParse<string[]>(selectedJob.requirements, []).map(
                        (req, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="size-4 text-primary shrink-0 mt-0.5" />
                            <span>{req}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                )}

                {safeJsonParse<string[]>(selectedJob.benefits, []).length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold uppercase text-muted-foreground mb-2">
                      {jt.benefitsLabel}
                    </h3>
                    <ul className="space-y-1.5 text-sm">
                      {safeJsonParse<string[]>(selectedJob.benefits, []).map((b, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Employer Contacts */}
                {(selectedJob.employer?.user?.phone ||
                  selectedJob.employer?.telegram ||
                  selectedJob.employer?.website ||
                  selectedJob.employer?.user?.email) && (
                  <div className="rounded-xl bg-secondary/50 border border-border p-4 space-y-2.5">
                    <h3 className="text-xs font-bold uppercase text-muted-foreground">
                      Iş beruvçi bilan boğlaniş
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedJob.employer?.user?.phone && (
                        <a
                          href={`tel:${selectedJob.employer.user.phone.replace(/\s+/g, "")}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-border text-xs font-bold hover:border-primary/50"
                        >
                          <Phone className="size-3.5 text-primary" />
                          {selectedJob.employer.user.phone}
                        </a>
                      )}
                      {selectedJob.employer?.telegram && (
                        <a
                          href={`https://t.me/${selectedJob.employer.telegram.replace(/^@/, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 text-xs font-bold hover:bg-sky-500/20"
                        >
                          <Send className="size-3.5" />
                          @{selectedJob.employer.telegram.replace(/^@/, "")}
                        </a>
                      )}
                      {selectedJob.employer?.user?.email && (
                        <a
                          href={`mailto:${selectedJob.employer.user.email}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-border text-xs font-bold hover:border-primary/50"
                        >
                          <Mail className="size-3.5 text-primary" />
                          {selectedJob.employer.user.email}
                        </a>
                      )}
                      {selectedJob.employer?.website && (
                        <a
                          href={
                            selectedJob.employer.website.startsWith("http")
                              ? selectedJob.employer.website
                              : `https://${selectedJob.employer.website}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-border text-xs font-bold hover:border-primary/50"
                        >
                          <Globe className="size-3.5 text-primary" />
                          {selectedJob.employer.website}
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {/* Apply Form */}
                {appliedMap[selectedJob.id] ? (
                  <div className="pt-5 border-t border-border">
                    <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="size-5 shrink-0" />
                        <span>Siz bu vakansiyaga ariza yuborgansiz!</span>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
                        {appliedMap[selectedJob.id]}
                      </span>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleApply}
                    className="pt-5 border-t border-border space-y-3"
                  >
                    <label className="block text-xs font-bold uppercase text-muted-foreground">
                      {jt.coverNoteLabel}
                    </label>
                    <textarea
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder={jt.coverNotePlaceholder}
                      className="w-full border border-input rounded-xl p-3 text-sm h-20 resize-none bg-background outline-none focus:border-primary"
                    />

                    {applyMsg && (
                      <div
                        className={`p-3 rounded-xl text-xs font-bold ${
                          applyMsg.type === "ok"
                            ? "bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/30"
                            : "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30"
                        }`}
                      >
                        {applyMsg.text}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={applying}
                      className="w-full h-11 rounded-xl bg-primary text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 disabled:opacity-50"
                    >
                      {applying ? (
                        jt.sending
                      ) : (
                        <>
                          {jt.applyBtn} <Send className="size-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

      <DeveloperCvModal developer={selectedDev} onClose={() => setSelectedDev(null)} />
      <JobsFooter />
    </div>
  );
}

export default function TechJobsPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      }
    >
      <TechJobsPortalInner />
    </Suspense>
  );
}
