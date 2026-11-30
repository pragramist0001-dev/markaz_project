"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Save,
  Eye,
  Phone,
  Send,
  Mail,
  MessageSquare,
} from "lucide-react";
import { adminFetch, resolveImageUrl } from "@/lib/api";
import { DeveloperCvModal } from "@/components/jobs/DeveloperCvModal";

const APP_STATUSES = [
  "Yangi",
  "Ko'rib chiqilmoqda",
  "Suhbatga taklif",
  "Qabul qilindi",
  "Rad etildi",
];

export default function AdminJobsApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});
  const [selectedDev, setSelectedDev] = useState<any | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const showStatus = (type: "ok" | "err", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const loadAll = async () => {
    try {
      const res = await adminFetch("/api/jobs-portal/admin/applications");
      if (res.ok) {
        const data = await res.json();
        setApplications(data);
        const drafts: Record<number, string> = {};
        data.forEach((a: any) => {
          drafts[a.id] = a.employerNote || "";
        });
        setNoteDrafts(drafts);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filtered = useMemo(() => {
    return applications.filter((a) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        a.developer?.user?.fullName?.toLowerCase().includes(q) ||
        a.job?.title?.toLowerCase().includes(q) ||
        a.job?.employer?.companyName?.toLowerCase().includes(q);
      const matchStatus = statusFilter === "ALL" || a.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [applications, search, statusFilter]);

  const handleUpdate = async (id: number, status: string) => {
    setSavingId(id);
    const employerNote = noteDrafts[id] ?? "";
    try {
      const res = await adminFetch(`/api/jobs-portal/admin/applications/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status, employerNote }),
      });
      if (res.ok) {
        setApplications((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status, employerNote } : a))
        );
        showStatus("ok", "Ariza holati va izoh saqlandi!");
      } else {
        showStatus("err", "Yangilashda xatolik");
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Arizani o'chirishni tasdiqlaysizmi?")) return;
    const res = await adminFetch(`/api/jobs-portal/admin/applications/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setApplications((prev) => prev.filter((a) => a.id !== id));
      showStatus("ok", "Ariza o'chirildi");
    }
  };

  return (
    <div className="max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
          Kelgan Arizalar (TechJobs)
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Dasturchilardan vakansiyalarga kelgan barcha arizalarni kuzatish, status belgilash va javob yozish.
        </p>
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

      {/* Search & Status Select */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="size-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nomzod ismi, vakansiya yoki kompaniya bo'yicha qidirish..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-gray-200 text-sm outline-none focus:border-primary"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-xl border border-gray-200 px-3 text-xs font-bold text-gray-700 bg-white"
        >
          <option value="ALL">Barcha arizalar ({applications.length})</option>
          {APP_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s} ({applications.filter((a) => a.status === s).length})
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="py-16 flex items-center justify-center text-gray-400 gap-2">
          <Loader2 className="size-6 animate-spin text-primary" /> Yuklanmoqda...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-gray-400 text-sm">
          Arizalar topilmadi.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => {
            const dev = app.developer;
            const avatarUrl = resolveImageUrl(dev?.user?.avatar);
            return (
              <div
                key={app.id}
                className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="size-12 rounded-xl bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center shrink-0">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={dev?.user?.fullName || "Nomzod"}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="font-black text-primary">
                          {(dev?.user?.fullName || "D").charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-primary">
                        {app.job?.employer?.companyName} • {app.job?.title}
                      </div>
                      <h3 className="font-extrabold text-lg text-gray-900">
                        {dev?.user?.fullName}
                      </h3>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {dev?.title} • {dev?.level} • Yuborilgan:{" "}
                        {new Date(app.createdAt).toLocaleString("uz-UZ")}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedDev(dev)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200"
                    >
                      <Eye className="size-3.5" /> To&apos;liq CV
                    </button>
                    <select
                      value={app.status}
                      disabled={savingId === app.id}
                      onChange={(e) => handleUpdate(app.id, e.target.value)}
                      className="h-9 rounded-xl border border-gray-200 bg-white px-3 text-xs font-bold text-gray-700"
                    >
                      {APP_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDelete(app.id)}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      title="O'chirish"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>

                {app.coverNote && (
                  <div className="text-xs bg-gray-50 border border-gray-100 p-3 rounded-xl text-gray-700">
                    <span className="font-bold text-gray-500 block mb-0.5">Nomzod xabari:</span>
                    &quot;{app.coverNote}&quot;
                  </div>
                )}

                <div className="flex flex-wrap gap-2 text-xs">
                  {dev?.user?.phone && (
                    <a
                      href={`tel:${dev.user.phone.replace(/\s+/g, "")}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 font-bold hover:text-primary"
                    >
                      <Phone className="size-3.5 text-primary" /> {dev.user.phone}
                    </a>
                  )}
                  {dev?.telegram && (
                    <a
                      href={`https://t.me/${dev.telegram.replace(/^@/, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 font-bold"
                    >
                      <Send className="size-3.5" /> @{dev.telegram.replace(/^@/, "")}
                    </a>
                  )}
                  {dev?.user?.email && (
                    <a
                      href={`mailto:${dev.user.email}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 font-bold"
                    >
                      <Mail className="size-3.5 text-primary" /> {dev.user.email}
                    </a>
                  )}
                </div>

                <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <MessageSquare className="size-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={noteDrafts[app.id] ?? ""}
                      onChange={(e) =>
                        setNoteDrafts((p) => ({ ...p, [app.id]: e.target.value }))
                      }
                      placeholder="Nomzodga javob / izoh..."
                      className="w-full h-9 pl-9 pr-3 rounded-xl border border-gray-200 bg-white text-xs outline-none focus:border-primary"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={savingId === app.id}
                    onClick={() => handleUpdate(app.id, app.status)}
                    className="h-9 px-4 rounded-xl bg-primary text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-primary/90 disabled:opacity-50 shrink-0"
                  >
                    {savingId === app.id ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Save className="size-3.5" />
                    )}
                    Saqlash
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <DeveloperCvModal developer={selectedDev} onClose={() => setSelectedDev(null)} />
    </div>
  );
}
