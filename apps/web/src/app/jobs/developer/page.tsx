"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Save,
  Upload,
  Loader2,
  Plus,
  Trash2,
  Eye,
  Briefcase,
  FileText,
  Send,
  CheckCircle2,
  AlertCircle,
  Search,
  Phone,
  Mail,
  Globe,
  X,
  MapPin,
  MessageSquare,
  ArrowUpRight,
  UserCheck,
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

export default function DeveloperCabinetPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"cv" | "apps" | "jobs">("cv");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [previewDev, setPreviewDev] = useState<any | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [applications, setApplications] = useState<any[]>([]);
  const [vacancies, setVacancies] = useState<any[]>([]);
  const [jobSearch, setJobSearch] = useState("");
  const [applyingId, setApplyingId] = useState<number | null>(null);
  const [selectedVacancy, setSelectedVacancy] = useState<any | null>(null);
  const [applyCoverNote, setApplyCoverNote] = useState("");

  const [form, setForm] = useState<any>({
    fullName: "",
    phone: "",
    avatar: "",
    email: "",
    title: "",
    level: "Junior",
    format: "Offline / Online",
    city: "Termiz",
    expectedSalary: "",
    isGraduate: false,
    graduateCourse: "",
    bio: "",
    skillsText: "",
    languagesText: "",
    experience: [] as any[],
    education: [] as any[],
    projects: [] as any[],
    github: "",
    linkedin: "",
    telegram: "",
    portfolioUrl: "",
    isOpenToWork: true,
  });

  const showStatus = (type: "ok" | "err", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  useEffect(() => {
    if (!getPortalToken()) {
      router.replace("/jobs/auth?mode=login");
      return;
    }

    Promise.all([
      portalFetch("/api/jobs-portal/me"),
      portalFetch("/api/jobs-portal/developer/applications"),
      fetch(`${API_BASE_URL}/api/jobs-portal/vacancies`, { cache: "no-store" }),
    ])
      .then(async ([meRes, appRes, vacRes]) => {
        if (meRes.ok) {
          const { user } = await meRes.json();
          if (user.role !== "developer") {
            router.replace("/jobs/employer");
            return;
          }
          const dp = user.developerProfile || {};
          setForm({
            fullName: user.fullName || "",
            phone: user.phone || "",
            avatar: user.avatar || "",
            email: user.email || "",
            title: dp.title || "",
            level: dp.level || "Junior",
            format: dp.format || "Offline / Online",
            city: dp.city || "Termiz",
            expectedSalary: dp.expectedSalary || "",
            isGraduate: Boolean(dp.isGraduate),
            graduateCourse: dp.graduateCourse || "",
            bio: dp.bio || "",
            skillsText: safeJsonParse<string[]>(dp.skills, []).join(", "),
            languagesText: safeJsonParse<string[]>(dp.languages, []).join(", "),
            experience: safeJsonParse<any[]>(dp.experience, []),
            education: safeJsonParse<any[]>(dp.education, []),
            projects: safeJsonParse<any[]>(dp.projects, []),
            github: dp.github || "",
            linkedin: dp.linkedin || "",
            telegram: dp.telegram || "",
            portfolioUrl: dp.portfolioUrl || "",
            isOpenToWork: dp.isOpenToWork !== undefined ? dp.isOpenToWork : true,
          });
        }
        if (appRes.ok) setApplications(await appRes.json());
        if (vacRes.ok) setVacancies(await vacRes.json());
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router]);

  const setF = (key: string, val: any) => setForm((p: any) => ({ ...p, [key]: val }));

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPortalImage(file);
      setF("avatar", url);
      showStatus("ok", "Rasm yuklandi! Endi 'Saqlaş' tugmasini bosing.");
    } catch (err: any) {
      showStatus("err", err.message);
    } finally {
      setUploading(false);
    }
  };

  const buildPayload = () => ({
    fullName: form.fullName,
    phone: form.phone,
    avatar: form.avatar || null,
    title: form.title,
    level: form.level,
    format: form.format,
    city: form.city,
    expectedSalary: form.expectedSalary,
    isGraduate: form.isGraduate,
    graduateCourse: form.graduateCourse,
    bio: form.bio,
    skills: form.skillsText
      .split(",")
      .map((s: string) => s.trim())
      .filter(Boolean),
    languages: form.languagesText
      .split(",")
      .map((s: string) => s.trim())
      .filter(Boolean),
    experience: form.experience,
    education: form.education,
    projects: form.projects,
    github: form.github,
    linkedin: form.linkedin,
    telegram: form.telegram,
    portfolioUrl: form.portfolioUrl,
    isOpenToWork: form.isOpenToWork,
  });

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await portalFetch("/api/jobs-portal/developer/profile", {
        method: "PUT",
        body: JSON.stringify(buildPayload()),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Saqlaşda xatolik");
      const token = getPortalToken();
      if (token && data.user) {
        setPortalSession(token, data.user);
      }
      showStatus("ok", "Rezyume (CV) muvaffaqiyatli saqlandi!");
    } catch (err: any) {
      showStatus("err", err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickApply = async (jobId: number, note = "") => {
    setApplyingId(jobId);
    try {
      const res = await portalFetch(`/api/jobs-portal/vacancies/${jobId}/apply`, {
        method: "POST",
        body: JSON.stringify({ coverNote: note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Xatolik");
      const appsRes = await portalFetch("/api/jobs-portal/developer/applications");
      if (appsRes.ok) setApplications(await appsRes.json());
      setApplyCoverNote("");
      setSelectedVacancy(null);
      showStatus("ok", "Vakansiyaga ariza yuborildi!");
    } catch (err: any) {
      showStatus("err", err.message);
    } finally {
      setApplyingId(null);
    }
  };

  const openPreview = () => {
    const p = buildPayload();
    setPreviewDev({
      ...p,
      skills: JSON.stringify(p.skills),
      languages: JSON.stringify(p.languages),
      experience: JSON.stringify(p.experience),
      education: JSON.stringify(p.education),
      projects: JSON.stringify(p.projects),
      user: {
        fullName: form.fullName,
        phone: form.phone,
        email: form.email,
        avatar: form.avatar,
      },
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-transparent">
        <JobsHeader />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const appliedJobIds = new Set(applications.map((a) => a.jobId));
  const filteredVacancies = vacancies.filter((v) => {
    const q = jobSearch.trim().toLowerCase();
    return (
      !q ||
      v.title?.toLowerCase().includes(q) ||
      v.employer?.companyName?.toLowerCase().includes(q)
    );
  });

  const navItems: {
    key: "cv" | "apps" | "jobs";
    label: string;
    icon: any;
    count?: number;
  }[] = [
    { key: "cv", label: "Mening Rezyumem (CV)", icon: FileText },
    { key: "apps", label: "Arizalarim", icon: Send, count: applications.length },
    { key: "jobs", label: "Vakansiyalar", icon: Briefcase, count: vacancies.length },
  ];

  const activeMeta = {
    cv: {
      title: "Mening Rezyumem (CV)",
      desc: "Töliq CV yarating, portfoliongizni kiriting va iş beruvçilarga öz tajribangizni körsating.",
    },
    apps: {
      title: "Yuborilgan arizalarim",
      desc: "Vakansiyalarga yuborilgan arizalar holati va iş beruvçilarning javoblarini kuzating.",
    },
    jobs: {
      title: "Oçiq vakansiyalar",
      desc: "Mos keladigan vakansiyani tanlab, 1 bosişda ariza yuboring.",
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
              {/* Developer mini profile */}
              <div className="flex items-center gap-3 pb-4 border-b border-border/70">
                <div className="size-12 rounded-xl bg-secondary border border-border overflow-hidden flex items-center justify-center shrink-0">
                  {form.avatar ? (
                    <img
                      src={resolveImageUrl(form.avatar)}
                      alt={form.fullName || "Avatar"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-lg font-black text-primary">
                      {(form.fullName?.[0] || "D").toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-black text-sm text-foreground truncate">
                    {form.fullName || "Dasturçi"}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {form.title || "IT Mutaxassis"}
                  </div>
                  <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                    <UserCheck className="size-3" />
                    {form.isOpenToWork ? "Iş izlamoqda" : "Band"}
                  </div>
                </div>
              </div>

              {/* Vertical Navigation */}
              <nav className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-1.5">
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
                  onClick={openPreview}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-secondary hover:bg-secondary/80 border border-border text-xs font-bold text-foreground transition-colors"
                >
                  <Eye className="size-4 text-primary" /> CV Körinişi (Preview)
                </button>
                <Link
                  href="/jobs"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-muted-foreground hover:text-primary hover:bg-secondary/50 transition-colors"
                >
                  Böş iş örinlari portali <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </aside>

          {/* Right Content Area */}
          <div className="flex-1 min-w-0 w-full">
            <div className="mb-5">
              <div className="text-xs font-bold text-primary uppercase tracking-wider mb-1">
                Dasturçi Kabineti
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

        {/* TAB 1: CV BUILDER */}
        {tab === "cv" && (
          <form onSubmit={handleSaveProfile} className="space-y-6">
            {/* Personal & Avatar */}
            <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
              <h2 className="text-lg font-black">1. Şaxsiy maʼlumotlar</h2>
              <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
                <div
                  onClick={() => !uploading && fileRef.current?.click()}
                  className="size-24 rounded-2xl border-2 border-dashed border-border bg-secondary/40 overflow-hidden flex items-center justify-center cursor-pointer hover:border-primary transition-colors shrink-0"
                >
                  {uploading ? (
                    <Loader2 className="size-6 animate-spin text-primary" />
                  ) : form.avatar ? (
                    <img
                      src={resolveImageUrl(form.avatar)}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Upload className="size-6 text-muted-foreground" />
                  )}
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarUpload}
                  />
                </div>
                <div className="space-y-2 flex-1">
                  <div className="text-sm font-bold">Profil rasmi</div>
                  <p className="text-xs text-muted-foreground">
                    Kompaniyalar rezyumengizni körganda professional rasm işonçni oşiradi.
                  </p>
                  <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-primary">
                    <input
                      type="checkbox"
                      checked={form.isOpenToWork}
                      onChange={(e) => setF("isOpenToWork", e.target.checked)}
                      className="accent-primary size-4"
                    />
                    Iş takliflari uçun oçiqman (Kompaniyalarga körinsin)
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                    Ism Familiya *
                  </label>
                  <input
                    required
                    className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                    value={form.fullName}
                    onChange={(e) => setF("fullName", e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                    Telefon raqam
                  </label>
                  <input
                    className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                    value={form.phone}
                    onChange={(e) => setF("phone", e.target.value)}
                    placeholder="+998 90 123 45 67"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                    Lavozim / Mutaxassislik *
                  </label>
                  <input
                    required
                    className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                    value={form.title}
                    onChange={(e) => setF("title", e.target.value)}
                    placeholder="Frontend React Developer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                    Daraja
                  </label>
                  <select
                    className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                    value={form.level}
                    onChange={(e) => setF("level", e.target.value)}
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
                    value={form.format}
                    onChange={(e) => setF("format", e.target.value)}
                  >
                    {["Offline / Online", "Offline", "Online", "Gibrid"].map((f) => (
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
                    value={form.city}
                    onChange={(e) => setF("city", e.target.value)}
                    placeholder="Termiz"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                    Kutilayotgan maoş
                  </label>
                  <input
                    className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                    value={form.expectedSalary}
                    onChange={(e) => setF("expectedSalary", e.target.value)}
                    placeholder="5 000 000 söm yoki 500$"
                  />
                </div>
                <div className="flex flex-col justify-center gap-2 pt-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-foreground">
                    <input
                      type="checkbox"
                      checked={form.isGraduate}
                      onChange={(e) => setF("isGraduate", e.target.checked)}
                      className="accent-primary size-4"
                    />
                    Men IT Center bitiruvçisiman
                  </label>
                  {form.isGraduate && (
                    <input
                      className="w-full h-9 border border-input rounded-lg px-3 text-xs bg-background"
                      value={form.graduateCourse}
                      onChange={(e) => setF("graduateCourse", e.target.value)}
                      placeholder="Bitirgan kursingiz (masalan: Full-Stack)"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                  Özingiz haqingizda (Bio)
                </label>
                <textarea
                  className="w-full border border-input rounded-xl p-3 text-sm bg-background h-24 resize-none"
                  value={form.bio}
                  onChange={(e) => setF("bio", e.target.value)}
                  placeholder="Tajribangiz, kuçli tomonlaringiz va maqsadlaringiz haqida yozing..."
                />
              </div>
            </div>

            {/* Skills & Languages */}
            <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-black">2. Könikmalar va Tillar</h2>
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                  Texnik könikmalar (vergul bilan ajratib yozing)
                </label>
                <input
                  className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                  value={form.skillsText}
                  onChange={(e) => setF("skillsText", e.target.value)}
                  placeholder="React, Next.js, TypeScript, Node.js, Tailwind CSS, Git"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">
                  Tillar (vergul bilan ajrating)
                </label>
                <input
                  className="w-full h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                  value={form.languagesText}
                  onChange={(e) => setF("languagesText", e.target.value)}
                  placeholder="Özbek (Ona tili), Ingliz (B2), Rus (B1)"
                />
              </div>
            </div>

            {/* Experience */}
            <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black">3. Iş tajribasi</h2>
                <button
                  type="button"
                  onClick={() =>
                    setF("experience", [
                      ...form.experience,
                      { company: "", role: "", period: "", desc: "" },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold bg-primary/10 text-primary px-3 py-1.5 rounded-lg"
                >
                  <Plus className="size-3.5" /> Qöşiş
                </button>
              </div>
              {form.experience.map((exp: any, idx: number) => (
                <div key={idx} className="p-4 rounded-xl bg-secondary/40 border border-border space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-muted-foreground">#{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setF(
                          "experience",
                          form.experience.filter((_: any, i: number) => i !== idx)
                        )
                      }
                      className="text-red-500 p-1 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      className="border border-input bg-background rounded-lg p-2 text-xs"
                      placeholder="Kompaniya"
                      value={exp.company}
                      onChange={(e) => {
                        const next = [...form.experience];
                        next[idx] = { ...exp, company: e.target.value };
                        setF("experience", next);
                      }}
                    />
                    <input
                      className="border border-input bg-background rounded-lg p-2 text-xs"
                      placeholder="Lavozim"
                      value={exp.role}
                      onChange={(e) => {
                        const next = [...form.experience];
                        next[idx] = { ...exp, role: e.target.value };
                        setF("experience", next);
                      }}
                    />
                    <input
                      className="border border-input bg-background rounded-lg p-2 text-xs"
                      placeholder="Davri (2025 - 2026)"
                      value={exp.period}
                      onChange={(e) => {
                        const next = [...form.experience];
                        next[idx] = { ...exp, period: e.target.value };
                        setF("experience", next);
                      }}
                    />
                  </div>
                  <textarea
                    className="w-full border border-input bg-background rounded-lg p-2 text-xs h-16 resize-none"
                    placeholder="Bajarilgan vazifalar..."
                    value={exp.desc}
                    onChange={(e) => {
                      const next = [...form.experience];
                      next[idx] = { ...exp, desc: e.target.value };
                      setF("experience", next);
                    }}
                  />
                </div>
              ))}
              {form.experience.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  Agar tajribangiz bölsa qöşing (yoki böş qoldiring).
                </p>
              )}
            </div>

            {/* Projects & Education */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black">4. Loyihalar (Portfolio)</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setF("projects", [...form.projects, { name: "", link: "", desc: "" }])
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold bg-primary/10 text-primary px-3 py-1.5 rounded-lg"
                  >
                    <Plus className="size-3.5" /> Qöşiş
                  </button>
                </div>
                {form.projects.map((proj: any, idx: number) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-secondary/40 border border-border space-y-2">
                    <div className="flex justify-between">
                      <span className="text-xs font-bold">Loyiha #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setF(
                            "projects",
                            form.projects.filter((_: any, i: number) => i !== idx)
                          )
                        }
                        className="text-red-500"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                    <input
                      className="w-full border border-input bg-background rounded-lg p-2 text-xs"
                      placeholder="Loyiha nomi"
                      value={proj.name}
                      onChange={(e) => {
                        const next = [...form.projects];
                        next[idx] = { ...proj, name: e.target.value };
                        setF("projects", next);
                      }}
                    />
                    <input
                      className="w-full border border-input bg-background rounded-lg p-2 text-xs"
                      placeholder="Havola (GitHub / Live URL)"
                      value={proj.link}
                      onChange={(e) => {
                        const next = [...form.projects];
                        next[idx] = { ...proj, link: e.target.value };
                        setF("projects", next);
                      }}
                    />
                    <input
                      className="w-full border border-input bg-background rounded-lg p-2 text-xs"
                      placeholder="Qisqa tavsif"
                      value={proj.desc}
                      onChange={(e) => {
                        const next = [...form.projects];
                        next[idx] = { ...proj, desc: e.target.value };
                        setF("projects", next);
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black">5. Taʼlim & Kurslar</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setF("education", [
                        ...form.education,
                        { place: "", degree: "", period: "" },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold bg-primary/10 text-primary px-3 py-1.5 rounded-lg"
                  >
                    <Plus className="size-3.5" /> Qöşiş
                  </button>
                </div>
                {form.education.map((edu: any, idx: number) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-secondary/40 border border-border space-y-2">
                    <div className="flex justify-between">
                      <span className="text-xs font-bold">Taʼlim #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setF(
                            "education",
                            form.education.filter((_: any, i: number) => i !== idx)
                          )
                        }
                        className="text-red-500"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                    <input
                      className="w-full border border-input bg-background rounded-lg p-2 text-xs"
                      placeholder="Öquv markazi / Universitet"
                      value={edu.place}
                      onChange={(e) => {
                        const next = [...form.education];
                        next[idx] = { ...edu, place: e.target.value };
                        setF("education", next);
                      }}
                    />
                    <input
                      className="w-full border border-input bg-background rounded-lg p-2 text-xs"
                      placeholder="Yönaliş / Daraja"
                      value={edu.degree}
                      onChange={(e) => {
                        const next = [...form.education];
                        next[idx] = { ...edu, degree: e.target.value };
                        setF("education", next);
                      }}
                    />
                    <input
                      className="w-full border border-input bg-background rounded-lg p-2 text-xs"
                      placeholder="Yil (2025 - 2026)"
                      value={edu.period}
                      onChange={(e) => {
                        const next = [...form.education];
                        next[idx] = { ...edu, period: e.target.value };
                        setF("education", next);
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Links & Save */}
            <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-black">6. Havolalar</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  className="h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                  placeholder="Telegram (@username yoki URL)"
                  value={form.telegram}
                  onChange={(e) => setF("telegram", e.target.value)}
                />
                <input
                  className="h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                  placeholder="GitHub URL"
                  value={form.github}
                  onChange={(e) => setF("github", e.target.value)}
                />
                <input
                  className="h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                  placeholder="LinkedIn URL"
                  value={form.linkedin}
                  onChange={(e) => setF("linkedin", e.target.value)}
                />
                <input
                  className="h-11 border border-input rounded-xl px-3.5 text-sm bg-background"
                  placeholder="Şaxsiy Portfolio sayt"
                  value={form.portfolioUrl}
                  onChange={(e) => setF("portfolioUrl", e.target.value)}
                />
              </div>

              <div className="flex justify-end pt-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 disabled:opacity-50"
                >
                  {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                  Rezyumeni saqlaş
                </button>
              </div>
            </div>
          </form>
        )}

        {/* TAB 2: MY APPLICATIONS */}
        {tab === "apps" && (
          <div className="space-y-4">
            {applications.length === 0 ? (
              <div className="bg-card border border-border rounded-2xl p-10 text-center text-muted-foreground">
                Hali birorta vakansiyaga ariza topşirmadingiz. &quot;Vakansiyalar&quot; bölimidan ariza yuborişingiz mumkin.
              </div>
            ) : (
              applications.map((app) => {
                const emp = app.job?.employer;
                const empPhone = emp?.user?.phone;
                const empEmail = emp?.user?.email;
                return (
                  <div
                    key={app.id}
                    className="bg-card border border-border rounded-2xl p-5 flex flex-col gap-3.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold text-primary">
                          {emp?.companyName}
                        </div>
                        <h3 className="font-extrabold text-lg text-foreground">{app.job?.title}</h3>
                        <div className="text-xs text-muted-foreground mt-1">
                          {app.job?.workFormat} • {app.job?.city} • {app.job?.salary} • Yuborilgan:{" "}
                          {new Date(app.createdAt).toLocaleDateString("uz-UZ")}
                        </div>
                      </div>
                      <span
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold self-start ${
                          app.status === "Suhbatga taklif" || app.status === "Qabul qilindi"
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : app.status === "Rad etildi"
                            ? "bg-red-500/15 text-red-700 dark:text-red-300"
                            : "bg-blue-500/15 text-blue-700 dark:text-blue-300"
                        }`}
                      >
                        {app.status}
                      </span>
                    </div>

                    {app.employerNote && (
                      <div className="rounded-xl bg-primary/10 border border-primary/25 p-3.5 text-xs text-foreground flex items-start gap-2.5">
                        <MessageSquare className="size-4 text-primary shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-primary block mb-0.5">
                            Iş beruvçidan javob / xabar:
                          </span>
                          <p className="leading-relaxed whitespace-pre-wrap">{app.employerNote}</p>
                        </div>
                      </div>
                    )}

                    {(empPhone || emp?.telegram || empEmail) && (
                      <div className="pt-2.5 border-t border-border/60 flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold text-muted-foreground uppercase mr-1">
                          Aloqa:
                        </span>
                        {empPhone && (
                          <a
                            href={`tel:${empPhone.replace(/\s+/g, "")}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-secondary text-xs font-bold hover:text-primary"
                          >
                            <Phone className="size-3.5 text-primary" /> {empPhone}
                          </a>
                        )}
                        {emp?.telegram && (
                          <a
                            href={`https://t.me/${emp.telegram.replace(/^@/, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-bold hover:bg-sky-500/20"
                          >
                            <Send className="size-3.5" /> @{emp.telegram.replace(/^@/, "")}
                          </a>
                        )}
                        {empEmail && (
                          <a
                            href={`mailto:${empEmail}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-secondary text-xs font-bold hover:text-primary"
                          >
                            <Mail className="size-3.5 text-primary" /> {empEmail}
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 3: BROWSE JOBS */}
        {tab === "jobs" && (
          <div className="space-y-5">
            <div className="relative max-w-md">
              <Search className="size-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={jobSearch}
                onChange={(e) => setJobSearch(e.target.value)}
                placeholder="Vakansiya yoki kompaniya qidiriş..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card text-sm outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredVacancies.map((v) => {
                const alreadyApplied = appliedJobIds.has(v.id);
                return (
                  <div
                    key={v.id}
                    className="bg-card border border-border rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-primary/40 transition-colors"
                  >
                    <div
                      onClick={() => {
                        setSelectedVacancy(v);
                        setApplyCoverNote("");
                      }}
                      className="cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-bold text-primary">
                          {v.employer?.companyName}
                        </span>
                        <span className="text-[11px] font-bold bg-secondary px-2.5 py-0.5 rounded">
                          {v.workFormat}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-base mb-1.5 hover:text-primary transition-colors">
                        {v.title}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                        {v.description}
                      </p>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-foreground">{v.salary}</span>
                        <span className="text-muted-foreground inline-flex items-center gap-1">
                          <MapPin className="size-3" /> {v.city}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVacancy(v);
                          setApplyCoverNote("");
                        }}
                        className="px-3.5 py-2.5 rounded-xl bg-secondary text-foreground text-xs font-bold hover:bg-secondary/80 shrink-0"
                      >
                        Batafsil
                      </button>
                      <button
                        type="button"
                        disabled={alreadyApplied || applyingId === v.id}
                        onClick={() => handleQuickApply(v.id)}
                        className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                          alreadyApplied
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 cursor-default"
                            : "bg-primary text-white hover:bg-primary/90"
                        }`}
                      >
                        {alreadyApplied
                          ? "✓ Ariza yuborilgan"
                          : applyingId === v.id
                          ? "Yuborilmoqda..."
                          : "1 bosişda ariza"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
          </div>
        </div>
      </main>

      {/* Vacancy Detail Modal */}
      {selectedVacancy &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setSelectedVacancy(null)}
            className="fixed inset-0 z-[9998] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-background border border-border rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl"
            >
              <div className="sticky top-0 bg-background/95 backdrop-blur-md border-b border-border px-6 py-4 flex items-center justify-between">
                <span className="text-xs font-bold text-primary uppercase">
                  {selectedVacancy.employer?.companyName}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedVacancy(null)}
                  className="size-9 rounded-xl bg-secondary flex items-center justify-center"
                >
                  <X className="size-4.5" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-foreground mb-2">
                    {selectedVacancy.title}
                  </h2>
                  <div className="flex flex-wrap gap-2 text-xs font-bold">
                    <span className="bg-primary/10 text-primary px-3 py-1 rounded-md">
                      {selectedVacancy.level}
                    </span>
                    <span className="bg-secondary px-3 py-1 rounded-md">
                      {selectedVacancy.workFormat}
                    </span>
                    <span className="bg-secondary px-3 py-1 rounded-md">
                      {selectedVacancy.city}
                    </span>
                    <span className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-3 py-1 rounded-md">
                      {selectedVacancy.salary}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase text-muted-foreground mb-1.5">
                    Vakansiya tavsifi
                  </h3>
                  <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">
                    {selectedVacancy.description}
                  </p>
                </div>

                {safeJsonParse<string[]>(selectedVacancy.requirements, []).length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase text-muted-foreground mb-1.5">
                      Talablar
                    </h3>
                    <ul className="space-y-1.5 text-sm">
                      {safeJsonParse<string[]>(selectedVacancy.requirements, []).map(
                        (r, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="size-4 text-primary shrink-0 mt-0.5" />
                            <span>{r}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                )}

                {safeJsonParse<string[]>(selectedVacancy.benefits, []).length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase text-muted-foreground mb-1.5">
                      Imkoniyatlar
                    </h3>
                    <ul className="space-y-1.5 text-sm">
                      {safeJsonParse<string[]>(selectedVacancy.benefits, []).map((b, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {(selectedVacancy.employer?.user?.phone ||
                  selectedVacancy.employer?.telegram ||
                  selectedVacancy.employer?.website) && (
                  <div className="rounded-xl bg-secondary/50 border border-border p-3.5 flex flex-wrap gap-2">
                    {selectedVacancy.employer?.user?.phone && (
                      <a
                        href={`tel:${selectedVacancy.employer.user.phone.replace(/\s+/g, "")}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-border text-xs font-bold"
                      >
                        <Phone className="size-3.5 text-primary" />
                        {selectedVacancy.employer.user.phone}
                      </a>
                    )}
                    {selectedVacancy.employer?.telegram && (
                      <a
                        href={`https://t.me/${selectedVacancy.employer.telegram.replace(/^@/, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 text-xs font-bold"
                      >
                        <Send className="size-3.5" />
                        @{selectedVacancy.employer.telegram.replace(/^@/, "")}
                      </a>
                    )}
                    {selectedVacancy.employer?.website && (
                      <a
                        href={
                          selectedVacancy.employer.website.startsWith("http")
                            ? selectedVacancy.employer.website
                            : `https://${selectedVacancy.employer.website}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-border text-xs font-bold"
                      >
                        <Globe className="size-3.5 text-primary" />
                        {selectedVacancy.employer.website}
                      </a>
                    )}
                  </div>
                )}

                {appliedJobIds.has(selectedVacancy.id) ? (
                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="size-4" /> Siz uşbu vakansiyaga ariza yuborgansiz.
                  </div>
                ) : (
                  <div className="pt-4 border-t border-border space-y-3">
                    <textarea
                      value={applyCoverNote}
                      onChange={(e) => setApplyCoverNote(e.target.value)}
                      placeholder="Iş beruvçiga qisqaça xabar (ixtiyoriy)..."
                      className="w-full border border-input rounded-xl p-3 text-sm h-20 resize-none bg-background outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      disabled={applyingId === selectedVacancy.id}
                      onClick={() => handleQuickApply(selectedVacancy.id, applyCoverNote)}
                      className="w-full h-11 rounded-xl bg-primary text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 disabled:opacity-50"
                    >
                      {applyingId === selectedVacancy.id ? (
                        "Yuborilmoqda..."
                      ) : (
                        <>
                          Ariza yuboriş <Send className="size-4" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

      <DeveloperCvModal developer={previewDev} onClose={() => setPreviewDev(null)} />
      <JobsFooter />
    </div>
  );
}
