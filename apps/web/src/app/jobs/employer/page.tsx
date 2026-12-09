"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  Upload,
  Loader2,
  Briefcase,
  Users,
  Building2,
  Search,
  Award,
  CheckCircle2,
  AlertCircle,
  UserCheck,
  Phone,
  Mail,
  Send,
  MessageSquare,
  ArrowUpRight,
} from "lucide-react";
import { API_BASE_URL, resolveImageUrl } from "@/lib/api";
import {
  getPortalToken,
  setPortalSession,
  portalFetch,
  safeJsonParse,
  uploadPortalImage,
} from "@/lib/portalApi";
import { JobsHeader } from "@/components/jobs/JobsHeader";
import { JobsFooter } from "@/components/jobs/JobsFooter";
import { DeveloperCvModal } from "@/components/jobs/DeveloperCvModal";

const emptyJob = {
  title: "",
  category: "Frontend",
  level: "Junior",
  workFormat: "Offline",
  city: "Termiz",
  salary: "",
  description: "",
  requirementsText: "",
  benefitsText: "",
  isActive: true,
};

export default function EmployerCabinetPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"jobs" | "candidates" | "talent" | "company">("jobs");
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [vacancies, setVacancies] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});
  const [savingAppId, setSavingAppId] = useState<number | null>(null);
  const [developers, setDevelopers] = useState<any[]>([]);
  const [selectedDev, setSelectedDev] = useState<any | null>(null);
  const [talentSearch, setTalentSearch] = useState("");

  // Job form
  const [editingJobId, setEditingJobId] = useState<number | null>(null);
  const [jobForm, setJobForm] = useState<any>({ ...emptyJob });
  const [savingJob, setSavingJob] = useState(false);

  // Company profile
  const [companyForm, setCompanyForm] = useState<any>({
    fullName: "",
    phone: "",
    companyName: "",
    industry: "IT & Texnologiya",
    companySize: "10-50 xodim",
    city: "Termiz",
    website: "",
    telegram: "",
    description: "",
    logo: "",
  });
  const [savingCompany, setSavingCompany] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const logoRef = useRef<HTMLInputElement>(null);

  const showStatus = (type: "ok" | "err", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const loadAll = useCallback(async () => {
    try {
      const [meRes, vacRes, appRes, devRes] = await Promise.all([
        portalFetch("/api/jobs-portal/me"),
        portalFetch("/api/jobs-portal/employer/vacancies"),
        portalFetch("/api/jobs-portal/employer/applications"),
        fetch(`${API_BASE_URL}/api/jobs-portal/developers`, { cache: "no-store" }),
      ]);

      if (meRes.ok) {
        const { user } = await meRes.json();
        if (user.role !== "employer") {
          router.replace("/jobs/developer");
          return;
        }
        const ep = user.employerProfile || {};
        setCompanyForm({
          fullName: user.fullName || "",
          phone: user.phone || "",
          companyName: ep.companyName || "",
          industry: ep.industry || "IT & Texnologiya",
          companySize: ep.companySize || "10-50 xodim",
          city: ep.city || "Termiz",
          website: ep.website || "",
          telegram: ep.telegram || "",
          description: ep.description || "",
          logo: ep.logo || "",
        });
      }
      if (vacRes.ok) setVacancies(await vacRes.json());
      if (appRes.ok) {
        const appsData = await appRes.json();
        setApplications(appsData);
        const drafts: Record<number, string> = {};
        if (Array.isArray(appsData)) {
          appsData.forEach((a: any) => {
            drafts[a.id] = a.employerNote || "";
          });
        }
        setNoteDrafts(drafts);
      }
      if (devRes.ok) setDevelopers(await devRes.json());
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!getPortalToken()) {
      router.replace("/jobs/auth?mode=login");
      return;
    }
    void Promise.resolve().then(() => loadAll());
  }, [router, loadAll]);

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobForm.title?.trim()) return;
    setSavingJob(true);
    try {
      const isNew = editingJobId === -1;
      const endpoint = isNew
        ? "/api/jobs-portal/employer/vacancies"
        : `/api/jobs-portal/employer/vacancies/${editingJobId}`;
      const method = isNew ? "POST" : "PUT";

      const res = await portalFetch(endpoint, {
        method,
        body: JSON.stringify({
          ...jobForm,
          requirements: jobForm.requirementsText
            .split("\n")
            .map((s: string) => s.trim())
            .filter(Boolean),
          benefits: jobForm.benefitsText
            .split("\n")
            .map((s: string) => s.trim())
            .filter(Boolean),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Saqlaşda xatolik");

      setEditingJobId(null);
      await loadAll();
      showStatus("ok", isNew ? "Yangi vakansiya joylandi!" : "Vakansiya yangilandi!");
    } catch (err: any) {
      showStatus("err", err.message);
    } finally {
      setSavingJob(false);
    }
  };

  const handleDeleteJob = async (id: number) => {
    if (!confirm("Vakansiyani öçirişni tasdiqlaysizmi?")) return;
    const res = await portalFetch(`/api/jobs-portal/employer/vacancies/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadAll();
      showStatus("ok", "Vakansiya öçirildi");
    }
  };

  const handleUpdateAppStatus = async (
    appId: number,
    status: string,
    customNote?: string
  ) => {
    setSavingAppId(appId);
    const employerNote = customNote !== undefined ? customNote : noteDrafts[appId] ?? "";
    try {
      const res = await portalFetch(
        `/api/jobs-portal/employer/applications/${appId}/status`,
        {
          method: "PUT",
          body: JSON.stringify({ status, employerNote }),
        }
      );
      if (res.ok) {
        setApplications((prev) =>
          prev.map((a) => (a.id === appId ? { ...a, status, employerNote } : a))
        );
        showStatus("ok", `Nomzod holati "${status}" va izoh saqlandi`);
      } else {
        showStatus("err", "Holatni saqlaşda xatolik");
      }
    } finally {
      setSavingAppId(null);
    }
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCompany(true);
    try {
      const res = await portalFetch("/api/jobs-portal/employer/profile", {
        method: "PUT",
        body: JSON.stringify(companyForm),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Saqlaşda xatolik");
      const token = getPortalToken();
      if (token && data.user) {
        setPortalSession(token, data.user);
      }
      showStatus("ok", "Kompaniya profili saqlandi!");
    } catch (err: any) {
      showStatus("err", err.message);
    } finally {
      setSavingCompany(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingLogo(true);
    try {
      const url = await uploadPortalImage(file);
      setCompanyForm((p: any) => ({ ...p, logo: url }));
      showStatus("ok", "Logo yuklandi! 'Saqlaş' tugmasini bosing.");
    } catch (err: any) {
      showStatus("err", err.message);
    } finally {
      setUploadingLogo(false);
    }
  };

  const filteredTalent = useMemo(() => {
    const q = talentSearch.trim().toLowerCase();
    return developers.filter((d) => {
      const skills = safeJsonParse<string[]>(d.skills, []).join(" ").toLowerCase();
      return (
        !q ||
        d.user?.fullName?.toLowerCase().includes(q) ||
        d.title?.toLowerCase().includes(q) ||
        skills.includes(q)
      );
    });
  }, [developers, talentSearch]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-secondary/20">
        <JobsHeader />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const navItems: {
    key: "jobs" | "candidates" | "talent" | "company";
    label: string;
    icon: any;
    count?: number;
  }[] = [
    { key: "jobs", label: "Vakansiyalarim", icon: Briefcase, count: vacancies.length },
    { key: "candidates", label: "Kelgan arizalar", icon: UserCheck, count: applications.length },
    { key: "talent", label: "Dasturçilar bazasi", icon: Users, count: developers.length },
    { key: "company", label: "Kompaniya profili", icon: Building2 },
  ];

  const activeMeta = {
    jobs: {
      title: "Vakansiyalarim",
      desc: "Kompaniyangiz vakansiyalarini yarating, tahrirlang va faolligini boşqaring.",
    },
    candidates: {
      title: "Kelgan arizalar",
      desc: "Nomzodlarning arizalarini körib çiqing, holatini belgilang va xabar yuboring.",
    },
    talent: {
      title: "Dasturçilar bazasi",
      desc: "IT Center bitiruvçilari va tajribali mutaxassislar rezyumelarini tanlang.",
    },
    company: {
      title: "Kompaniya profili",
      desc: "Kompaniya nomi, faoliyat turi, logo va aloqa maʼlumotlarini tahrirlang.",
    },
  }[tab];

  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <JobsHeader />

      <main className="flex-1 container mx-auto px-4 lg:px-8 py-6 lg:py-8 max-w-7xl">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Left Sidebar */}
          <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-24 space-y-4">
            <div className="bg-card/95 backdrop-blur-md border border-border rounded-2xl p-4 shadow-sm space-y-4">
              {/* Company mini profile */}
              <div className="flex items-center gap-3 pb-4 border-b border-border/70">
                <div className="size-12 rounded-xl bg-secondary border border-border overflow-hidden flex items-center justify-center shrink-0">
                  {companyForm.logo ? (
                    <img
                      src={resolveImageUrl(companyForm.logo)}
                      alt={companyForm.companyName || "Logo"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Building2 className="size-5 text-primary" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-black text-sm text-foreground truncate">
                    {companyForm.companyName || "Kompaniya"}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {companyForm.industry || "IT & Texnologiya"}
                  </div>
                  <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                    <CheckCircle2 className="size-3" /> Iş beruvçi
                  </div>
                </div>
              </div>

              {/* Vertical Navigation */}
              <nav className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setTab(item.key)}
                      className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all text-left ${
                        active
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary/70"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="size-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.count !== undefined && (
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-extrabold shrink-0 ${
                            active
                              ? "bg-black/15 text-primary-foreground"
                              : "bg-secondary text-foreground"
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Quick Actions */}
              <div className="pt-3 border-t border-border/70 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setTab("jobs");
                    setEditingJobId(-1);
                    setJobForm({ ...emptyJob, city: companyForm.city || "Termiz" });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary/90 transition-colors"
                >
                  <Plus className="size-4" /> Yangi vakansiya
                </button>
                <Link
                  href="/jobs"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-muted-foreground hover:text-primary hover:bg-secondary/50 transition-colors"
                >
                  Study Jobs portali <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </aside>

          {/* Right Content Area */}
          <div className="flex-1 min-w-0 w-full">
            <div className="mb-5">
              <div className="text-xs font-bold text-primary uppercase tracking-wider mb-1">
                {companyForm.companyName || "Kompaniya"} Kabineti
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-foreground">
                {activeMeta.title}
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                {activeMeta.desc}
              </p>
            </div>

        {statusMsg && (
          <div
            className={`mb-6 p-4 rounded-xl border flex items-center gap-2.5 text-sm font-bold ${
              statusMsg.type === "ok"
                ? "bg-green-50 border-green-200 text-green-700"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {statusMsg.type === "ok" ? (
              <CheckCircle2 className="size-5 shrink-0" />
            ) : (
              <AlertCircle className="size-5 shrink-0" />
            )}
            {statusMsg.text}
          </div>
        )}

        {/* TAB 1: VACANCIES */}
        {tab === "jobs" && (
          <div className="space-y-6">
            {editingJobId !== null && (
              <form
                onSubmit={handleSaveJob}
                className="bg-card border border-border rounded-2xl p-6 space-y-4"
              >
                <h2 className="text-xl font-black">
                  {editingJobId === -1 ? "Yangi Vakansiya" : "Vakansiyani tahrirlaş"}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                      Lavozim nomi *
                    </label>
                    <input
                      required
                      className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                      value={jobForm.title}
                      onChange={(e) => setJobForm((p: any) => ({ ...p, title: e.target.value }))}
                      placeholder="Junior Frontend Developer (React)"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                      Yönaliş
                    </label>
                    <select
                      className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                      value={jobForm.category}
                      onChange={(e) => setJobForm((p: any) => ({ ...p, category: e.target.value }))}
                    >
                      {["Frontend", "Backend", "Full-Stack", "Mobile", "UI/UX Dizayn", "Data / AI", "DevOps", "Boşqa"].map(
                        (c) => (
                          <option key={c}>{c}</option>
                        )
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                      Daraja
                    </label>
                    <select
                      className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                      value={jobForm.level}
                      onChange={(e) => setJobForm((p: any) => ({ ...p, level: e.target.value }))}
                    >
                      {["Intern", "Junior", "Middle", "Senior"].map((l) => (
                        <option key={l}>{l}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                      Iş formati
                    </label>
                    <select
                      className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                      value={jobForm.workFormat}
                      onChange={(e) => setJobForm((p: any) => ({ ...p, workFormat: e.target.value }))}
                    >
                      {["Offline", "Online", "Gibrid"].map((f) => (
                        <option key={f}>{f}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                      Şahar
                    </label>
                    <input
                      className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                      value={jobForm.city}
                      onChange={(e) => setJobForm((p: any) => ({ ...p, city: e.target.value }))}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                      Maoş
                    </label>
                    <input
                      className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                      value={jobForm.salary}
                      onChange={(e) => setJobForm((p: any) => ({ ...p, salary: e.target.value }))}
                      placeholder="5 000 000 - 8 000 000 söm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                      Vakansiya tavsifi
                    </label>
                    <textarea
                      className="w-full border border-input rounded-xl p-3 text-sm bg-background h-24 resize-none"
                      value={jobForm.description}
                      onChange={(e) => setJobForm((p: any) => ({ ...p, description: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                      Talablar (har biri yangi qatorda)
                    </label>
                    <textarea
                      className="w-full border border-input rounded-xl p-3 text-sm bg-background h-28 resize-none"
                      value={jobForm.requirementsText}
                      onChange={(e) =>
                        setJobForm((p: any) => ({ ...p, requirementsText: e.target.value }))
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                      Imkoniyatlar (har biri yangi qatorda)
                    </label>
                    <textarea
                      className="w-full border border-input rounded-xl p-3 text-sm bg-background h-28 resize-none"
                      value={jobForm.benefitsText}
                      onChange={(e) =>
                        setJobForm((p: any) => ({ ...p, benefitsText: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={jobForm.isActive}
                    onChange={(e) => setJobForm((p: any) => ({ ...p, isActive: e.target.checked }))}
                    className="accent-primary size-4"
                  />
                  Vakansiya faol (Saytda körinsin)
                </label>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingJobId(null)}
                    className="px-5 py-2.5 rounded-xl bg-secondary text-sm font-bold inline-flex items-center gap-1.5"
                  >
                    <X className="size-4" /> Bekor
                  </button>
                  <button
                    type="submit"
                    disabled={savingJob}
                    className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {savingJob ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                    Saqlaş
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vacancies.map((job) => (
                <div key={job.id} className="bg-card border border-border rounded-2xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                          job.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {job.isActive ? "Faol" : "Töxtatilgan"}
                      </span>
                      <h3 className="font-extrabold text-lg mt-1.5">{job.title}</h3>
                      <p className="text-xs text-muted-foreground">
                        {job.level} • {job.workFormat} • {job.salary}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingJobId(job.id);
                          setJobForm({
                            ...job,
                            requirementsText: safeJsonParse<string[]>(job.requirements, []).join("\n"),
                            benefitsText: safeJsonParse<string[]>(job.benefits, []).join("\n"),
                          });
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg"
                      >
                        <Edit2 className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteJob(job.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      Kelgan arizalar: <strong>{job._count?.applications || 0}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setTab("candidates")}
                      className="text-primary font-bold hover:underline"
                    >
                      Nomzodlarni köriş →
                    </button>
                  </div>
                </div>
              ))}
              {vacancies.length === 0 && editingJobId === null && (
                <div className="md:col-span-2 bg-card border border-border rounded-2xl p-10 text-center text-muted-foreground">
                  Hali vakansiya joylamadingiz. &quot;Yangi vakansiya&quot; tugmasini bosing.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: CANDIDATE APPLICATIONS */}
        {tab === "candidates" && (
          <div className="space-y-4">
            {applications.length === 0 ? (
              <div className="bg-card border border-border rounded-2xl p-10 text-center text-muted-foreground">
                Hali vakansiyalaringizga ariza kelmagan. &quot;Dasturçilar bazasi&quot; dan tayyor nomzodlarni körişingiz mumkin.
              </div>
            ) : (
              applications.map((app) => {
                const dev = app.developer;
                const devPhone = dev?.user?.phone;
                const devEmail = dev?.user?.email;
                const devAvatar = resolveImageUrl(dev?.user?.avatar);
                return (
                  <div
                    key={app.id}
                    className="bg-card border border-border rounded-2xl p-5 space-y-4"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="size-12 rounded-xl bg-secondary border border-border overflow-hidden flex items-center justify-center shrink-0">
                          {devAvatar ? (
                            <img
                              src={devAvatar}
                              alt={dev?.user?.fullName || "Nomzod"}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="font-black text-primary">
                              {(dev?.user?.fullName || "D").charAt(0)}
                            </span>
                          )}
                        </div>
                        <div className="space-y-1 min-w-0">
                          <div className="text-xs font-bold text-primary">{app.job?.title}</div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-extrabold text-lg">
                              {dev?.user?.fullName}
                            </h3>
                            {dev?.isGraduate && (
                              <span className="text-[11px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                                IT Center bitiruvçisi
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {dev?.title} • {dev?.level} • {dev?.city || "Surxondaryo"}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setSelectedDev(dev)}
                          className="px-4 py-2 rounded-xl bg-secondary text-foreground text-xs font-bold hover:bg-secondary/80"
                        >
                          Töliq CV ni oçiş
                        </button>
                        <select
                          value={app.status}
                          disabled={savingAppId === app.id}
                          onChange={(e) => handleUpdateAppStatus(app.id, e.target.value)}
                          className="h-9 border border-border bg-background rounded-xl px-3 text-xs font-bold"
                        >
                          {[
                            "Yangi",
                            "Körib çiqilmoqda",
                            "Suhbatga taklif",
                            "Qabul qilindi",
                            "Rad etildi",
                          ].map((st) => (
                            <option key={st}>{st}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {app.coverNote && (
                      <div className="text-xs bg-secondary/50 p-3 rounded-xl text-foreground/90">
                        <span className="font-bold text-muted-foreground block mb-0.5">
                          Nomzod xabari:
                        </span>
                        &quot;{app.coverNote}&quot;
                      </div>
                    )}

                    {/* Quick contact links */}
                    {(devPhone || dev?.telegram || devEmail) && (
                      <div className="flex flex-wrap items-center gap-2">
                        {devPhone && (
                          <a
                            href={`tel:${devPhone.replace(/\s+/g, "")}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary text-xs font-bold hover:text-primary"
                          >
                            <Phone className="size-3.5 text-primary" /> {devPhone}
                          </a>
                        )}
                        {dev?.telegram && (
                          <a
                            href={`https://t.me/${dev.telegram.replace(/^@/, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-bold hover:bg-sky-500/20"
                          >
                            <Send className="size-3.5" /> @{dev.telegram.replace(/^@/, "")}
                          </a>
                        )}
                        {devEmail && (
                          <a
                            href={`mailto:${devEmail}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary text-xs font-bold hover:text-primary"
                          >
                            <Mail className="size-3.5 text-primary" /> {devEmail}
                          </a>
                        )}
                      </div>
                    )}

                    {/* Employer Note / Interview Invite Box */}
                    <div className="pt-3 border-t border-border/60 flex flex-col sm:flex-row gap-2">
                      <div className="relative flex-1">
                        <MessageSquare className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={noteDrafts[app.id] ?? ""}
                          onChange={(e) =>
                            setNoteDrafts((p) => ({ ...p, [app.id]: e.target.value }))
                          }
                          placeholder="Nomzodga javob / suhbat vaqti va manzilini yozing..."
                          className="w-full h-9 pl-9 pr-3 rounded-xl border border-input bg-background text-xs outline-none focus:border-primary"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={savingAppId === app.id}
                        onClick={() => handleUpdateAppStatus(app.id, app.status)}
                        className="h-9 px-4 rounded-xl bg-primary text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-primary/90 disabled:opacity-50 shrink-0"
                      >
                        {savingAppId === app.id ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Save className="size-3.5" />
                        )}
                        Izohni yuboriş
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 3: TALENT DIRECTORY */}
        {tab === "talent" && (
          <div className="space-y-5">
            <div className="relative max-w-md">
              <Search className="size-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={talentSearch}
                onChange={(e) => setTalentSearch(e.target.value)}
                placeholder="Texnologiya, ism yoki lavozim böyiça qidiriş..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card text-sm outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTalent.map((dev) => {
                const skills = safeJsonParse<string[]>(dev.skills, []);
                const avatarUrl = resolveImageUrl(dev.user?.avatar);
                return (
                  <div
                    key={dev.id}
                    onClick={() => setSelectedDev(dev)}
                    className="bg-card border border-border rounded-2xl p-5 hover:border-primary/50 transition-all cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="size-11 rounded-xl bg-secondary border border-border overflow-hidden flex items-center justify-center shrink-0">
                            {avatarUrl ? (
                              <img
                                src={avatarUrl}
                                alt={dev.user?.fullName || "Developer"}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="font-black text-primary">
                                {(dev.user?.fullName || "D").charAt(0)}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-extrabold text-base truncate">
                              {dev.user?.fullName}
                            </h3>
                            <p className="text-xs font-bold text-primary truncate">
                              {dev.title} • {dev.level}
                            </p>
                          </div>
                        </div>
                        {dev.isGraduate && (
                          <Award className="size-4 text-primary shrink-0" />
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {skills.slice(0, 4).map((sk, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] bg-secondary px-2 py-0.5 rounded font-semibold"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold">{dev.expectedSalary || "Kelişiladi"}</span>
                      <div className="flex items-center gap-2">
                        {dev.telegram && (
                          <a
                            href={`https://t.me/${dev.telegram.replace(/^@/, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            title="Telegram"
                            className="p-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 hover:bg-sky-500/20"
                          >
                            <Send className="size-3.5" />
                          </a>
                        )}
                        <span className="text-primary font-bold">CV köriş →</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: COMPANY PROFILE */}
        {tab === "company" && (
          <form
            onSubmit={handleSaveCompany}
            className="bg-card border border-border rounded-2xl p-6 space-y-5"
          >
            <h2 className="text-xl font-black">Kompaniya maʼlumotlari</h2>
            <div className="flex items-center gap-4">
              <div
                onClick={() => !uploadingLogo && logoRef.current?.click()}
                className="size-20 rounded-2xl border-2 border-dashed border-border bg-secondary/40 overflow-hidden flex items-center justify-center cursor-pointer hover:border-primary shrink-0"
              >
                {uploadingLogo ? (
                  <Loader2 className="size-6 animate-spin text-primary" />
                ) : companyForm.logo ? (
                  <img
                    src={resolveImageUrl(companyForm.logo)}
                    alt="Logo"
                    className="w-full h-full object-contain p-1.5"
                  />
                ) : (
                  <Upload className="size-6 text-muted-foreground" />
                )}
                <input
                  ref={logoRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLogoUpload}
                />
              </div>
              <div className="text-xs text-muted-foreground">
                Kompaniya logotipini yuklaş uçun çapdagi maydonga bosing.
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                  Kompaniya nomi *
                </label>
                <input
                  required
                  className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                  value={companyForm.companyName}
                  onChange={(e) =>
                    setCompanyForm((p: any) => ({ ...p, companyName: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                  HR / Masʼul şaxs ismi
                </label>
                <input
                  className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                  value={companyForm.fullName}
                  onChange={(e) =>
                    setCompanyForm((p: any) => ({ ...p, fullName: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                  Telefon
                </label>
                <input
                  className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                  value={companyForm.phone}
                  onChange={(e) =>
                    setCompanyForm((p: any) => ({ ...p, phone: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                  Soha
                </label>
                <input
                  className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                  value={companyForm.industry}
                  onChange={(e) =>
                    setCompanyForm((p: any) => ({ ...p, industry: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                  Xodimlar soni
                </label>
                <input
                  className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                  value={companyForm.companySize}
                  onChange={(e) =>
                    setCompanyForm((p: any) => ({ ...p, companySize: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                  Şahar
                </label>
                <input
                  className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                  value={companyForm.city}
                  onChange={(e) =>
                    setCompanyForm((p: any) => ({ ...p, city: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                  Veb-sayt
                </label>
                <input
                  className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                  value={companyForm.website}
                  onChange={(e) =>
                    setCompanyForm((p: any) => ({ ...p, website: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                  Telegram
                </label>
                <input
                  className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                  value={companyForm.telegram}
                  onChange={(e) =>
                    setCompanyForm((p: any) => ({ ...p, telegram: e.target.value }))
                  }
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                Kompaniya haqida
              </label>
              <textarea
                className="w-full border border-input rounded-xl p-3 text-sm bg-background h-24 resize-none"
                value={companyForm.description}
                onChange={(e) =>
                  setCompanyForm((p: any) => ({ ...p, description: e.target.value }))
                }
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingCompany}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 disabled:opacity-50"
              >
                {savingCompany ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                Saqlaş
              </button>
            </div>
          </form>
        )}
          </div>
        </div>
      </main>

      <DeveloperCvModal developer={selectedDev} onClose={() => setSelectedDev(null)} />
      <JobsFooter />
    </div>
  );
}
