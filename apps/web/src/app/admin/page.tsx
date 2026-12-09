"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Users,
  Type,
  Settings,
  Star,
  UserPlus,
  ExternalLink,
  Phone,
  CheckCircle,
  ArrowRight,
  Loader2,
  Newspaper,
} from "lucide-react";
import Link from "next/link";
import { API_BASE_URL, adminFetch } from "@/lib/api";

export default function AdminDashboard() {
  const [counts, setCounts] = useState({
    courses: 0,
    mentors: 0,
    testimonials: 0,
    leadsTotal: 0,
    leadsNew: 0,
  });
  const [recentLeads, setRecentLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const [cRes, mRes, tRes, lRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/courses`, { cache: "no-store" }),
        fetch(`${API_BASE_URL}/api/mentors`, { cache: "no-store" }),
        fetch(`${API_BASE_URL}/api/testimonials`, { cache: "no-store" }),
        adminFetch("/api/leads"),
      ]);

      const courses = cRes.ok ? await cRes.json() : [];
      const mentors = mRes.ok ? await mRes.json() : [];
      const testimonials = tRes.ok ? await tRes.json() : [];
      const leads = lRes.ok ? await lRes.json() : [];

      setCounts({
        courses: Array.isArray(courses) ? courses.length : 0,
        mentors: Array.isArray(mentors) ? mentors.length : 0,
        testimonials: Array.isArray(testimonials) ? testimonials.length : 0,
        leadsTotal: Array.isArray(leads) ? leads.length : 0,
        leadsNew: Array.isArray(leads)
          ? leads.filter((l: any) => l.status === "Yangi").length
          : 0,
      });
      setRecentLeads(Array.isArray(leads) ? leads.slice(0, 5) : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadDashboard());
  }, [loadDashboard]);

  const markLeadSeen = async (id: number) => {
    const res = await adminFetch(`/api/leads/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status: "Körildi" }),
    });
    if (res.ok) loadDashboard();
  };

  const sections = [
    {
      label: "Sozlamalar & Sayt Bölimlari",
      desc: "Rasmlar, logo, statistikalar, Offline/Online matnlar, FAQ, Telegram va parol",
      icon: Settings,
      href: "/admin/settings",
      color: "text-orange-600",
      bg: "bg-orange-100",
    },
    {
      label: "Mijozlar (Arizalar)",
      desc: "Saytdan kelgan arizalarni köriş va holatini boşqariş",
      icon: UserPlus,
      href: "/admin/leads",
      color: "text-blue-600",
      bg: "bg-blue-100",
      badge: counts.leadsNew > 0 ? `${counts.leadsNew} yangi` : undefined,
    },
    {
      label: "Matnlar (3 til)",
      desc: "Menyu, hero, markaz haqida, footer va barça tarjima matnlari",
      icon: Type,
      href: "/admin/content",
      color: "text-indigo-600",
      bg: "bg-indigo-100",
    },
    {
      label: "Kurslar",
      desc: "Kurs qöşiş, narx, format (Offline/Online), rasm va tavsiflar",
      icon: BookOpen,
      href: "/admin/courses",
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      label: "Mentorlar",
      desc: "Rasm, bio, könikmalar, reyting va ijtimoiy tarmoq havolalari",
      icon: Users,
      href: "/admin/mentors",
      color: "text-purple-600",
      bg: "bg-purple-100",
    },
    {
      label: "Blog & Tadbirlar",
      desc: "Markazdagi tadbirlar, master-klasslar va yangiliklarni joylaş",
      icon: Newspaper,
      href: "/admin/blog",
      color: "text-emerald-600",
      bg: "bg-emerald-100",
    },
    {
      label: "Öquvçilar Natijalari",
      desc: "Bitiruvçilar fikri, rasmlari va reytinglarini boşqariş",
      icon: Star,
      href: "/admin/testimonials",
      color: "text-yellow-600",
      bg: "bg-yellow-100",
    },
  ];

  return (
    <div className="max-w-7xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Boşqaruv Paneli</h1>
          <p className="text-gray-500 mt-1">
            Saytning barça bölimlari, rasmlari, kurslari va arizalarini şu yerdan nazorat qiling.
          </p>
        </div>
        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-gray-200 text-gray-700 font-bold text-sm hover:border-primary hover:text-primary transition-colors self-start"
        >
          Saytni oçiş <ExternalLink className="size-4" />
        </Link>
      </div>

      {/* Live Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="text-xs font-bold text-gray-400 uppercase">Yangi arizalar</div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-black text-blue-600">
              {loading ? "—" : counts.leadsNew}
            </span>
            <span className="text-xs text-gray-400 font-semibold">
              / {counts.leadsTotal} jami
            </span>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="text-xs font-bold text-gray-400 uppercase">Kurslar</div>
          <div className="text-3xl font-black text-gray-900 mt-2">
            {loading ? "—" : counts.courses}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="text-xs font-bold text-gray-400 uppercase">Mentorlar</div>
          <div className="text-3xl font-black text-gray-900 mt-2">
            {loading ? "—" : counts.mentors}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <div className="text-xs font-bold text-gray-400 uppercase">Odzivlar</div>
          <div className="text-3xl font-black text-gray-900 mt-2">
            {loading ? "—" : counts.testimonials}
          </div>
        </div>
      </div>

      {/* Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {sections.map((s, i) => (
          <Link
            href={s.href}
            key={i}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-primary/40 transition-all group relative"
          >
            {s.badge && (
              <span className="absolute top-4 right-4 text-[11px] font-bold bg-blue-600 text-white px-2.5 py-0.5 rounded-full">
                {s.badge}
              </span>
            )}
            <div className="flex items-start gap-4">
              <div
                className={`size-13 rounded-2xl ${s.bg} flex items-center justify-center shrink-0`}
              >
                <s.icon className={`size-6 ${s.color}`} />
              </div>
              <div>
                <p className="text-lg font-black text-gray-900 group-hover:text-primary transition-colors">
                  {s.label}
                </p>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">{s.desc}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Leads */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-gray-900">Sönggi arizalar</h2>
            <p className="text-xs text-gray-500">Sayt orqali kelgan oxirgi 5 ta sörov</p>
          </div>
          <Link
            href="/admin/leads"
            className="text-xs font-bold text-primary inline-flex items-center gap-1 hover:underline"
          >
            Barçasi <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-6 flex items-center gap-2 text-gray-400 text-sm">
            <Loader2 className="size-4 animate-spin" /> Yuklanmoqda...
          </div>
        ) : recentLeads.length === 0 ? (
          <div className="p-6 text-center text-gray-400 text-sm">Hozirça arizalar yöq</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentLeads.map((lead) => (
              <div
                key={lead.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50/70"
              >
                <div>
                  <div className="font-bold text-gray-900 text-sm">{lead.name}</div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {lead.course} • {new Date(lead.createdAt).toLocaleString("uz-UZ")}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={`tel:${lead.phone}`}
                    className="text-xs font-bold text-blue-600 inline-flex items-center gap-1 hover:underline"
                  >
                    <Phone className="size-3.5" /> {lead.phone}
                  </a>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      lead.status === "Yangi"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {lead.status}
                  </span>
                  {lead.status === "Yangi" && (
                    <button
                      onClick={() => markLeadSeen(lead.id)}
                      className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg"
                      title="Körildi"
                    >
                      <CheckCircle className="size-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
