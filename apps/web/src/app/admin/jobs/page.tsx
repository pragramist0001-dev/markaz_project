"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Code2,
  Building2,
  FileCheck2,
  Loader2,
  Save,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Award,
  ArrowRight,
  BarChart3,
} from "lucide-react";
import { adminFetch } from "@/lib/api";
import { DEFAULT_SITE_SETTINGS, useSiteData } from "@/context/SiteContext";

export default function AdminJobsDashboardPage() {
  const { refreshSiteData } = useSiteData();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [portalSettings, setPortalSettings] = useState({
    jobs_show_stats: DEFAULT_SITE_SETTINGS.jobs_show_stats,
    jobs_stat_1_value: DEFAULT_SITE_SETTINGS.jobs_stat_1_value,
    jobs_stat_1_label: DEFAULT_SITE_SETTINGS.jobs_stat_1_label,
    jobs_stat_2_value: DEFAULT_SITE_SETTINGS.jobs_stat_2_value,
    jobs_stat_2_label: DEFAULT_SITE_SETTINGS.jobs_stat_2_label,
    jobs_stat_3_value: DEFAULT_SITE_SETTINGS.jobs_stat_3_value,
    jobs_stat_3_label: DEFAULT_SITE_SETTINGS.jobs_stat_3_label,
    jobs_stat_4_value: DEFAULT_SITE_SETTINGS.jobs_stat_4_value,
    jobs_stat_4_label: DEFAULT_SITE_SETTINGS.jobs_stat_4_label,
    jobs_hero_badge: DEFAULT_SITE_SETTINGS.jobs_hero_badge,
    jobs_hero_title: DEFAULT_SITE_SETTINGS.jobs_hero_title,
    jobs_hero_desc: DEFAULT_SITE_SETTINGS.jobs_hero_desc,
    jobs_featured_skills: DEFAULT_SITE_SETTINGS.jobs_featured_skills,
  });

  const showStatus = (type: "ok" | "err", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const loadData = async () => {
    try {
      const [statsRes, setRes] = await Promise.all([
        adminFetch("/api/jobs-portal/admin/stats"),
        adminFetch("/api/settings/admin"),
      ]);
      if (statsRes.ok) {
        setStats(await statsRes.json());
      }
      if (setRes.ok) {
        const sData = await setRes.json();
        setPortalSettings((prev) => ({
          jobs_show_stats: sData.jobs_show_stats ?? prev.jobs_show_stats,
          jobs_stat_1_value: sData.jobs_stat_1_value ?? prev.jobs_stat_1_value,
          jobs_stat_1_label: sData.jobs_stat_1_label || prev.jobs_stat_1_label,
          jobs_stat_2_value: sData.jobs_stat_2_value ?? prev.jobs_stat_2_value,
          jobs_stat_2_label: sData.jobs_stat_2_label || prev.jobs_stat_2_label,
          jobs_stat_3_value: sData.jobs_stat_3_value ?? prev.jobs_stat_3_value,
          jobs_stat_3_label: sData.jobs_stat_3_label || prev.jobs_stat_3_label,
          jobs_stat_4_value: sData.jobs_stat_4_value ?? prev.jobs_stat_4_value,
          jobs_stat_4_label: sData.jobs_stat_4_label || prev.jobs_stat_4_label,
          jobs_hero_badge: sData.jobs_hero_badge ?? prev.jobs_hero_badge,
          jobs_hero_title: sData.jobs_hero_title ?? prev.jobs_hero_title,
          jobs_hero_desc: sData.jobs_hero_desc ?? prev.jobs_hero_desc,
          jobs_featured_skills: sData.jobs_featured_skills || prev.jobs_featured_skills,
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSavePortalSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminFetch("/api/settings/bulk", {
        method: "POST",
        body: JSON.stringify({ settings: portalSettings }),
      });
      if (!res.ok) throw new Error("Sozlamalarni saqlashda xatolik");
      await refreshSiteData();
      showStatus("ok", "TechJobs statistika va portal sozlamalari saqlandi!");
    } catch (err: any) {
      showStatus("err", err.message || "Xatolik yuz berdi");
    } finally {
      setSaving(false);
    }
  };

  const setField = (key: keyof typeof portalSettings, value: string) => {
    setPortalSettings((p) => ({ ...p, [key]: value }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-gray-500 gap-2">
        <Loader2 className="size-6 animate-spin text-primary" /> Yuklanmoqda...
      </div>
    );
  }

  const appStatuses: { key: string; label: string; barClass: string }[] = [
    { key: "Yangi", label: "Yangi", barClass: "bg-blue-500" },
    { key: "Ko'rib chiqilmoqda", label: "Ko'rib chiqilmoqda", barClass: "bg-amber-500" },
    { key: "Suhbatga taklif", label: "Suhbatga taklif", barClass: "bg-emerald-500" },
    { key: "Qabul qilindi", label: "Qabul qilindi", barClass: "bg-green-600" },
    { key: "Rad etildi", label: "Rad etildi", barClass: "bg-red-500" },
  ];

  const totalApps = stats?.applicationsTotal || 0;

  return (
    <div className="max-w-7xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-2">
            <BarChart3 className="size-3.5" /> TechJobs Admin
          </span>
          <h1 className="text-3xl font-black text-gray-900">
            Job Statistika va Boshqaruv
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            Vakansiyalar, dasturchilar rezyumelari, kompaniyalar, kelgan arizalar va TechJobs sahifasidagi statistikalarni boshqaring.
          </p>
        </div>

        <Link
          href="/jobs"
          target="_blank"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-gray-200 text-gray-700 font-bold text-sm hover:border-primary hover:text-primary transition-colors self-start"
        >
          TechJobs saytini ochish <ExternalLink className="size-4" />
        </Link>
      </div>

      {statusMsg && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-2.5 text-sm font-bold ${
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

      {/* Live KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/admin/jobs/vacancies"
          className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:border-primary/40 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-400 uppercase">Vakansiyalar</span>
            <Briefcase className="size-5 text-primary" />
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-gray-900">
              {stats?.vacanciesActive ?? 0}
            </span>
            <span className="text-xs font-semibold text-gray-400">
              faol / {stats?.vacanciesTotal ?? 0} jami
            </span>
          </div>
        </Link>

        <Link
          href="/admin/jobs/developers"
          className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:border-primary/40 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-400 uppercase">Dasturchilar (CV)</span>
            <Code2 className="size-5 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-gray-900">
              {stats?.developersTotal ?? 0}
            </span>
            <span className="text-xs font-semibold text-emerald-600">
              {stats?.developersGraduates ?? 0} bitiruvchi
            </span>
          </div>
        </Link>

        <Link
          href="/admin/jobs/employers"
          className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:border-primary/40 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-400 uppercase">Ish beruvchilar</span>
            <Building2 className="size-5 text-indigo-600" />
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-gray-900">
              {stats?.employersTotal ?? 0}
            </span>
            <span className="text-xs font-semibold text-indigo-600">
              {stats?.employersVerified ?? 0} tasdiqlangan
            </span>
          </div>
        </Link>

        <Link
          href="/admin/jobs/applications"
          className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:border-primary/40 transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-400 uppercase">Kelgan arizalar</span>
            <FileCheck2 className="size-5 text-blue-600" />
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-blue-600">
              {stats?.applicationsTotal ?? 0}
            </span>
            <span className="text-xs font-semibold text-gray-400">
              {stats?.applicationsByStatus?.Yangi ?? 0} yangi
            </span>
          </div>
        </Link>
      </div>

      {/* Breakdown Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-gray-900 flex items-center gap-2">
              <TrendingUp className="size-5 text-primary" /> Arizalar holati bo&apos;yicha
            </h2>
            <Link
              href="/admin/jobs/applications"
              className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
            >
              Barchasi <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {appStatuses.map((s) => {
              const count = stats?.applicationsByStatus?.[s.key] ?? 0;
              const pct = totalApps > 0 ? Math.round((count / totalApps) * 100) : 0;
              return (
                <div key={s.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-gray-700">
                    <span>{s.label}</span>
                    <span>
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${s.barClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-black text-gray-900 flex items-center gap-2">
            <Award className="size-5 text-emerald-600" /> Vakansiyalar taqsimoti
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-gray-50 p-4 border border-gray-100">
              <div className="text-xs font-bold text-gray-400 uppercase mb-2">Yo&apos;nalishlar</div>
              <div className="space-y-1.5 text-xs">
                {Object.entries(stats?.byCategory || {}).length === 0 ? (
                  <span className="text-gray-400">Ma&apos;lumot yo&apos;q</span>
                ) : (
                  Object.entries(stats?.byCategory || {}).map(([cat, cnt]) => (
                    <div key={cat} className="flex justify-between font-bold text-gray-700">
                      <span>{cat}</span>
                      <span className="text-primary">{String(cnt)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="rounded-xl bg-gray-50 p-4 border border-gray-100 space-y-4">
              <div>
                <div className="text-xs font-bold text-gray-400 uppercase mb-2">Daraja</div>
                <div className="space-y-1 text-xs">
                  {Object.entries(stats?.byLevel || {}).map(([lvl, cnt]) => (
                    <div key={lvl} className="flex justify-between font-bold text-gray-700">
                      <span>{lvl}</span>
                      <span className="text-emerald-600">{String(cnt)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-gray-400 uppercase mb-2">Ish formati</div>
                <div className="space-y-1 text-xs">
                  {Object.entries(stats?.byFormat || {}).map(([fmt, cnt]) => (
                    <div key={fmt} className="flex justify-between font-bold text-gray-700">
                      <span>{fmt}</span>
                      <span className="text-indigo-600">{String(cnt)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TechJobs Portal Stats & Public Settings Form */}
      <form
        onSubmit={handleSavePortalSettings}
        className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-xl font-black text-gray-900">
              TechJobs Portal Statistikasi va Matnlari
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              /jobs sahifasida ko&apos;rinadigan statistika kartochkalari, ommabop texnologiyalar va asosiy matnlarni tahrirlang.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-gray-700 bg-gray-50 border border-gray-200 px-3.5 py-2 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={portalSettings.jobs_show_stats === "true"}
              onChange={(e) => setField("jobs_show_stats", e.target.checked ? "true" : "false")}
              className="accent-primary size-4"
            />
            Saytda statistika blokini ko&apos;rsatish
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((num) => {
            const valKey = `jobs_stat_${num}_value` as keyof typeof portalSettings;
            const lblKey = `jobs_stat_${num}_label` as keyof typeof portalSettings;
            return (
              <div key={num} className="p-4 rounded-xl border border-gray-200 bg-gray-50/70 space-y-2.5">
                <div className="text-[11px] font-extrabold text-primary uppercase">
                  {num}-Statistika
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">
                    Qiymat (bo&apos;sh = jonli DB soni)
                  </label>
                  <input
                    type="text"
                    value={portalSettings[valKey]}
                    onChange={(e) => setField(valKey, e.target.value)}
                    placeholder={num <= 3 ? "Avto (jonli)" : "180+"}
                    className="w-full h-10 border border-gray-200 rounded-lg px-3 text-sm bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">
                    Sarlavha
                  </label>
                  <input
                    type="text"
                    value={portalSettings[lblKey]}
                    onChange={(e) => setField(lblKey, e.target.value)}
                    className="w-full h-10 border border-gray-200 rounded-lg px-3 text-sm bg-white"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
              Hero nishoni (bo&apos;sh qoldirilsa standart til matni chiqadi)
            </label>
            <input
              type="text"
              value={portalSettings.jobs_hero_badge}
              onChange={(e) => setField("jobs_hero_badge", e.target.value)}
              placeholder="IT Center Karyera Platformasi"
              className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
              Ommabop texnologiyalar filtri (vergul bilan)
            </label>
            <input
              type="text"
              value={portalSettings.jobs_featured_skills}
              onChange={(e) => setField("jobs_featured_skills", e.target.value)}
              placeholder="React, Next.js, Node.js, Flutter, Python"
              className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
              Hero sarlavhasi (ixtiyoriy maxsus matn)
            </label>
            <input
              type="text"
              value={portalSettings.jobs_hero_title}
              onChange={(e) => setField("jobs_hero_title", e.target.value)}
              placeholder="Ish topish va kuchli IT mutaxassislarni tanlash maydoni"
              className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
              Hero tavsifi (ixtiyoriy maxsus matn)
            </label>
            <textarea
              value={portalSettings.jobs_hero_desc}
              onChange={(e) => setField("jobs_hero_desc", e.target.value)}
              placeholder="Bitiruvchilar va tajribali dasturchilar to'liq CV yaratib ish topishadi..."
              className="w-full border border-gray-200 rounded-xl p-3.5 text-sm h-20 resize-none bg-white"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 disabled:opacity-50"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Statistika va Sozlamalarni Saqlash
          </button>
        </div>
      </form>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-black text-gray-900">So&apos;nggi vakansiyalar</h3>
            <Link href="/admin/jobs/vacancies" className="text-xs font-bold text-primary hover:underline">
              Boshqarish →
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {(stats?.recentVacancies || []).map((v: any) => (
              <div key={v.id} className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-primary">{v.employer?.companyName}</div>
                  <div className="font-bold text-sm text-gray-900 truncate">{v.title}</div>
                  <div className="text-xs text-gray-400">
                    {v.level} • {v.workFormat} • {v.salary}
                  </div>
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                    v.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {v.isActive ? "Faol" : "To'xtatilgan"}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-black text-gray-900">So&apos;nggi kelgan arizalar</h3>
            <Link href="/admin/jobs/applications" className="text-xs font-bold text-primary hover:underline">
              Boshqarish →
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {(stats?.recentApplications || []).length === 0 ? (
              <div className="p-6 text-center text-xs text-gray-400">Hozircha arizalar yo&apos;q</div>
            ) : (
              (stats?.recentApplications || []).map((a: any) => (
                <div key={a.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-gray-900 truncate">
                      {a.developer?.user?.fullName}
                    </div>
                    <div className="text-xs text-gray-500 truncate">
                      {a.job?.title} ({a.job?.employer?.companyName})
                    </div>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 shrink-0">
                    {a.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
