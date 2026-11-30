"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  Search,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Power,
  Building2,
} from "lucide-react";
import { adminFetch } from "@/lib/api";
import { safeJsonParse } from "@/lib/portalApi";

const emptyVacancyForm = {
  employerId: "",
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

export default function AdminJobsVacanciesPage() {
  const [vacancies, setVacancies] = useState<any[]>([]);
  const [employers, setEmployers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null); // -1 = create new
  const [form, setForm] = useState<any>({ ...emptyVacancyForm });
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [catFilter, setCatFilter] = useState("ALL");

  const showStatus = (type: "ok" | "err", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const loadAll = async () => {
    try {
      const [vRes, eRes] = await Promise.all([
        adminFetch("/api/jobs-portal/admin/vacancies"),
        adminFetch("/api/jobs-portal/admin/employers"),
      ]);
      if (vRes.ok) setVacancies(await vRes.json());
      if (eRes.ok) setEmployers(await eRes.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filtered = useMemo(() => {
    return vacancies.filter((v) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        v.title?.toLowerCase().includes(q) ||
        v.employer?.companyName?.toLowerCase().includes(q) ||
        v.city?.toLowerCase().includes(q);
      const matchActive =
        activeFilter === "ALL" ||
        (activeFilter === "active" && v.isActive) ||
        (activeFilter === "inactive" && !v.isActive);
      const matchCat = catFilter === "ALL" || v.category === catFilter;
      return matchSearch && matchActive && matchCat;
    });
  }, [vacancies, search, activeFilter, catFilter]);

  const handleOpenNew = () => {
    setEditingId(-1);
    setForm({
      ...emptyVacancyForm,
      employerId: employers[0]?.id ? String(employers[0].id) : "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenEdit = (v: any) => {
    setEditingId(v.id);
    setForm({
      employerId: String(v.employerId || ""),
      title: v.title || "",
      category: v.category || "Frontend",
      level: v.level || "Junior",
      workFormat: v.workFormat || "Offline",
      city: v.city || "Termiz",
      salary: v.salary || "",
      description: v.description || "",
      requirementsText: safeJsonParse<string[]>(v.requirements, []).join("\n"),
      benefitsText: safeJsonParse<string[]>(v.benefits, []).join("\n"),
      isActive: Boolean(v.isActive),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.employerId || !form.title?.trim()) {
      showStatus("err", "Kompaniya va lavozim nomi kiritilishi shart");
      return;
    }
    setSaving(true);
    try {
      const isNew = editingId === -1;
      const endpoint = isNew
        ? "/api/jobs-portal/admin/vacancies"
        : `/api/jobs-portal/admin/vacancies/${editingId}`;
      const res = await adminFetch(endpoint, {
        method: isNew ? "POST" : "PUT",
        body: JSON.stringify({
          employerId: Number(form.employerId),
          title: form.title,
          category: form.category,
          level: form.level,
          workFormat: form.workFormat,
          city: form.city,
          salary: form.salary,
          description: form.description,
          requirements: form.requirementsText
            .split("\n")
            .map((s: string) => s.trim())
            .filter(Boolean),
          benefits: form.benefitsText
            .split("\n")
            .map((s: string) => s.trim())
            .filter(Boolean),
          isActive: form.isActive,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Saqlashda xatolik");
      setEditingId(null);
      await loadAll();
      showStatus("ok", isNew ? "Yangi vakansiya qo'shildi!" : "Vakansiya yangilandi!");
    } catch (err: any) {
      showStatus("err", err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (v: any) => {
    const res = await adminFetch(`/api/jobs-portal/admin/vacancies/${v.id}`, {
      method: "PUT",
      body: JSON.stringify({ isActive: !v.isActive }),
    });
    if (res.ok) {
      setVacancies((prev) =>
        prev.map((item) => (item.id === v.id ? { ...item, isActive: !v.isActive } : item))
      );
      showStatus("ok", !v.isActive ? "Vakansiya faollashtirildi" : "Vakansiya to'xtatildi");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Vakansiyani o'chirishni tasdiqlaysizmi?")) return;
    const res = await adminFetch(`/api/jobs-portal/admin/vacancies/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setVacancies((prev) => prev.filter((v) => v.id !== id));
      showStatus("ok", "Vakansiya o'chirildi");
    }
  };

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
            Vakansiyalar Boshqaruvi
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            TechJobs portalidagi barcha ish o&apos;rinlarini qo&apos;shish, tahrirlash, faollashtirish va o&apos;chirish.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenNew}
          disabled={employers.length === 0}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 disabled:opacity-50 self-start"
        >
          <Plus className="size-4" /> Yangi vakansiya
        </button>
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

      {editingId !== null && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4"
        >
          <h2 className="text-lg font-black text-gray-900">
            {editingId === -1 ? "Yangi vakansiya qo'shish" : "Vakansiyani tahrirlash"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Kompaniya (Ish beruvchi) *
              </label>
              <select
                required
                value={form.employerId}
                onChange={(e) => setForm((p: any) => ({ ...p, employerId: e.target.value }))}
                className="w-full h-11 border border-gray-200 rounded-xl px-3 text-sm bg-white"
              >
                <option value="">Tanlang...</option>
                {employers.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.companyName} ({emp.user?.fullName})
                  </option>
                ))}
              </select>
            </div>
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Lavozim nomi *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm((p: any) => ({ ...p, title: e.target.value }))}
                placeholder="Middle React / Next.js Developer"
                className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Yo&apos;nalish
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm((p: any) => ({ ...p, category: e.target.value }))}
                className="w-full h-11 border border-gray-200 rounded-xl px-3 text-sm bg-white"
              >
                {["Frontend", "Backend", "Full-Stack", "Mobile", "UI/UX Dizayn", "Data / AI", "DevOps", "Boshqa"].map(
                  (c) => (
                    <option key={c}>{c}</option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Daraja
              </label>
              <select
                value={form.level}
                onChange={(e) => setForm((p: any) => ({ ...p, level: e.target.value }))}
                className="w-full h-11 border border-gray-200 rounded-xl px-3 text-sm bg-white"
              >
                {["Intern / Stajyor", "Junior", "Middle", "Senior"].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Ish formati
              </label>
              <select
                value={form.workFormat}
                onChange={(e) => setForm((p: any) => ({ ...p, workFormat: e.target.value }))}
                className="w-full h-11 border border-gray-200 rounded-xl px-3 text-sm bg-white"
              >
                {["Offline", "Online", "Hybrid"].map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Shahar
              </label>
              <input
                value={form.city}
                onChange={(e) => setForm((p: any) => ({ ...p, city: e.target.value }))}
                className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Maosh
              </label>
              <input
                value={form.salary}
                onChange={(e) => setForm((p: any) => ({ ...p, salary: e.target.value }))}
                placeholder="5 000 000 - 10 000 000 so'm"
                className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
              />
            </div>

            <div className="md:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Tavsif
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((p: any) => ({ ...p, description: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm h-24 resize-none bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Talablar (har biri yangi qatorda)
              </label>
              <textarea
                value={form.requirementsText}
                onChange={(e) => setForm((p: any) => ({ ...p, requirementsText: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm h-28 resize-none bg-white"
              />
            </div>
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Imkoniyatlar (har biri yangi qatorda)
              </label>
              <textarea
                value={form.benefitsText}
                onChange={(e) => setForm((p: any) => ({ ...p, benefitsText: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm h-28 resize-none bg-white"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-bold text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((p: any) => ({ ...p, isActive: e.target.checked }))}
              className="accent-primary size-4"
            />
            Vakansiya faol (TechJobs saytida ko&apos;rinsin)
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="px-5 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-bold text-sm inline-flex items-center gap-1.5"
            >
              <X className="size-4" /> Bekor qilish
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-sm inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Saqlash
            </button>
          </div>
        </form>
      )}

      {/* Search & Select Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="size-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Lavozim, kompaniya yoki shahar bo'yicha qidirish..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-gray-200 text-sm outline-none focus:border-primary"
          />
        </div>
        <select
          value={activeFilter}
          onChange={(e) => setActiveFilter(e.target.value)}
          className="h-10 rounded-xl border border-gray-200 px-3 text-xs font-bold text-gray-700 bg-white"
        >
          <option value="ALL">Barcha holatlar</option>
          <option value="active">Faol vakansiyalar</option>
          <option value="inactive">To&apos;xtatilganlar</option>
        </select>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="h-10 rounded-xl border border-gray-200 px-3 text-xs font-bold text-gray-700 bg-white"
        >
          <option value="ALL">Barcha yo&apos;nalishlar</option>
          {["Frontend", "Backend", "Full-Stack", "Mobile", "UI/UX Dizayn", "Data / AI", "DevOps", "Boshqa"].map(
            (c) => (
              <option key={c} value={c}>
                {c}
              </option>
            )
          )}
        </select>
      </div>

      {loading ? (
        <div className="py-16 flex items-center justify-center text-gray-400 gap-2">
          <Loader2 className="size-6 animate-spin text-primary" /> Yuklanmoqda...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-gray-400 text-sm">
          Vakansiyalar topilmadi.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((v) => (
            <div
              key={v.id}
              className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
                      <Building2 className="size-3.5" />
                      {v.employer?.companyName}
                    </div>
                    <h3 className="font-extrabold text-lg text-gray-900 mt-0.5">{v.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleActive(v)}
                    title={v.isActive ? "To'xtatish" : "Faollashtirish"}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                      v.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    <Power className="size-3" />
                    {v.isActive ? "Faol" : "To'xtatilgan"}
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px] font-bold mb-2">
                  <span className="bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded-md">
                    {v.category}
                  </span>
                  <span className="bg-primary/10 text-primary px-2.5 py-0.5 rounded-md">
                    {v.level}
                  </span>
                  <span className="bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded-md">
                    {v.workFormat} • {v.city}
                  </span>
                  <span className="bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-md">
                    {v.salary}
                  </span>
                </div>

                <p className="text-xs text-gray-500 line-clamp-2">{v.description}</p>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                <span className="text-gray-500">
                  Arizalar: <strong className="text-gray-900">{v._count?.applications || 0}</strong>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(v)}
                    className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                    title="Tahrirlash"
                  >
                    <Edit2 className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(v.id)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                    title="O'chirish"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
