"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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
  Building2,
  ShieldCheck,
  Upload,
  Globe,
  Phone,
  Send,
} from "lucide-react";
import { adminFetch, resolveImageUrl, uploadAdminImage } from "@/lib/api";

const emptyEmployerForm = {
  email: "",
  password: "",
  companyName: "",
  fullName: "",
  phone: "",
  industry: "IT & Texnologiya",
  companySize: "10-50 xodim",
  city: "Termiz",
  website: "",
  telegram: "",
  description: "",
  logo: "",
  isVerified: true,
};

export default function AdminJobsEmployersPage() {
  const [employers, setEmployers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<any>({ ...emptyEmployerForm });
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const logoRef = useRef<HTMLInputElement>(null);

  const [search, setSearch] = useState("");
  const [verifyFilter, setVerifyFilter] = useState("ALL");

  const showStatus = (type: "ok" | "err", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const loadAll = async () => {
    try {
      const res = await adminFetch("/api/jobs-portal/admin/employers");
      if (res.ok) setEmployers(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filtered = useMemo(() => {
    return employers.filter((e) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        e.companyName?.toLowerCase().includes(q) ||
        e.user?.fullName?.toLowerCase().includes(q) ||
        e.user?.email?.toLowerCase().includes(q) ||
        e.city?.toLowerCase().includes(q);
      const matchVerify =
        verifyFilter === "ALL" ||
        (verifyFilter === "verified" && e.isVerified) ||
        (verifyFilter === "unverified" && !e.isVerified);
      return matchSearch && matchVerify;
    });
  }, [employers, search, verifyFilter]);

  const handleOpenNew = () => {
    setEditingId(-1);
    setForm({ ...emptyEmployerForm });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenEdit = (e: any) => {
    setEditingId(e.id);
    setForm({
      email: e.user?.email || "",
      password: "",
      companyName: e.companyName || "",
      fullName: e.user?.fullName || "",
      phone: e.user?.phone || "",
      industry: e.industry || "IT & Texnologiya",
      companySize: e.companySize || "10-50 xodim",
      city: e.city || "Termiz",
      website: e.website || "",
      telegram: e.telegram || "",
      description: e.description || "",
      logo: e.logo || "",
      isVerified: Boolean(e.isVerified),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadAdminImage(file);
      setForm((p: any) => ({ ...p, logo: url }));
    } catch (err: any) {
      showStatus("err", err.message || "Logo yuklashda xatolik");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isNew = editingId === -1;
      const endpoint = isNew
        ? "/api/jobs-portal/admin/employers"
        : `/api/jobs-portal/admin/employers/${editingId}`;
      const payload: any = {
        companyName: form.companyName,
        fullName: form.fullName,
        phone: form.phone,
        industry: form.industry,
        companySize: form.companySize,
        city: form.city,
        website: form.website,
        telegram: form.telegram,
        description: form.description,
        logo: form.logo || null,
        isVerified: form.isVerified,
      };
      if (isNew) {
        payload.email = form.email;
        payload.password = form.password;
      }

      const res = await adminFetch(endpoint, {
        method: isNew ? "POST" : "PUT",
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Saqlashda xatolik");
      setEditingId(null);
      await loadAll();
      showStatus("ok", isNew ? "Yangi kompaniya qo'shildi!" : "Kompaniya profili yangilandi!");
    } catch (err: any) {
      showStatus("err", err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleVerified = async (emp: any) => {
    const res = await adminFetch(`/api/jobs-portal/admin/employers/${emp.id}`, {
      method: "PUT",
      body: JSON.stringify({ isVerified: !emp.isVerified }),
    });
    if (res.ok) {
      setEmployers((prev) =>
        prev.map((item) =>
          item.id === emp.id ? { ...item, isVerified: !emp.isVerified } : item
        )
      );
      showStatus(
        "ok",
        !emp.isVerified ? "Kompaniya tasdiqlandi" : "Kompaniya tasdig'i olib tashlandi"
      );
    }
  };

  const handleDelete = async (id: number) => {
    if (
      !confirm(
        "Kompaniya va unga tegishli barcha vakansiyalarni o'chirishni tasdiqlaysizmi?"
      )
    )
      return;
    const res = await adminFetch(`/api/jobs-portal/admin/employers/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setEmployers((prev) => prev.filter((item) => item.id !== id));
      showStatus("ok", "Kompaniya o'chirildi");
    }
  };

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
            Ish Beruvchi Kompaniyalar
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            TechJobs portalidagi barcha kompaniyalarni tasdiqlash, ma&apos;lumotlarini tahrirlash va yangi kompaniya qo&apos;shish.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenNew}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 self-start"
        >
          <Plus className="size-4" /> Yangi kompaniya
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
            {editingId === -1 ? "Yangi kompaniya qo'shish" : "Kompaniyani tahrirlash"}
          </h2>

          <div className="flex items-center gap-4">
            <div
              onClick={() => !uploading && logoRef.current?.click()}
              className="size-16 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 overflow-hidden flex items-center justify-center cursor-pointer hover:border-primary shrink-0"
            >
              {uploading ? (
                <Loader2 className="size-5 animate-spin text-primary" />
              ) : form.logo ? (
                <img
                  src={resolveImageUrl(form.logo)}
                  alt="Logo"
                  className="w-full h-full object-contain p-1"
                />
              ) : (
                <Upload className="size-5 text-gray-400" />
              )}
              <input
                ref={logoRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoUpload}
              />
            </div>
            <div className="text-xs text-gray-500">
              Kompaniya logotipini yuklash uchun chapdagi katakka bosing.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {editingId === -1 && (
              <>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((p: any) => ({ ...p, email: e.target.value }))}
                    className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Parol *
                  </label>
                  <input
                    required
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm((p: any) => ({ ...p, password: e.target.value }))}
                    className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Kompaniya nomi *
              </label>
              <input
                required
                value={form.companyName}
                onChange={(e) => setForm((p: any) => ({ ...p, companyName: e.target.value }))}
                className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                HR / Mas&apos;ul shaxs
              </label>
              <input
                value={form.fullName}
                onChange={(e) => setForm((p: any) => ({ ...p, fullName: e.target.value }))}
                className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Telefon
              </label>
              <input
                value={form.phone}
                onChange={(e) => setForm((p: any) => ({ ...p, phone: e.target.value }))}
                className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Soha (Industry)
              </label>
              <input
                value={form.industry}
                onChange={(e) => setForm((p: any) => ({ ...p, industry: e.target.value }))}
                className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Jamoa hajmi
              </label>
              <input
                value={form.companySize}
                onChange={(e) => setForm((p: any) => ({ ...p, companySize: e.target.value }))}
                className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
              />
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
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Telegram (@hr_username)
              </label>
              <input
                value={form.telegram}
                onChange={(e) => setForm((p: any) => ({ ...p, telegram: e.target.value }))}
                className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
              />
            </div>
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Veb-sayt
              </label>
              <input
                value={form.website}
                onChange={(e) => setForm((p: any) => ({ ...p, website: e.target.value }))}
                className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
              />
            </div>
            <div className="md:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Kompaniya haqida
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((p: any) => ({ ...p, description: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm h-20 resize-none bg-white"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-bold text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isVerified}
              onChange={(e) => setForm((p: any) => ({ ...p, isVerified: e.target.checked }))}
              className="accent-primary size-4"
            />
            Tasdiqlangan kompaniya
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

      {/* Search & Select Filter */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="size-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Kompaniya nomi, HR ismi, email yoki shahar bo'yicha qidirish..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-gray-200 text-sm outline-none focus:border-primary"
          />
        </div>
        <select
          value={verifyFilter}
          onChange={(e) => setVerifyFilter(e.target.value)}
          className="h-10 rounded-xl border border-gray-200 px-3 text-xs font-bold text-gray-700 bg-white"
        >
          <option value="ALL">Barcha kompaniyalar ({employers.length})</option>
          <option value="verified">Tasdiqlanganlar</option>
          <option value="unverified">Tasdiqlanmaganlar</option>
        </select>
      </div>

      {loading ? (
        <div className="py-16 flex items-center justify-center text-gray-400 gap-2">
          <Loader2 className="size-6 animate-spin text-primary" /> Yuklanmoqda...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-gray-400 text-sm">
          Kompaniyalar topilmadi.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((emp) => {
            const logoUrl = resolveImageUrl(emp.logo);
            return (
              <div
                key={emp.id}
                className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start gap-3 mb-3">
                    <div className="size-12 rounded-xl bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center shrink-0">
                      {logoUrl ? (
                        <img
                          src={logoUrl}
                          alt={emp.companyName}
                          className="w-full h-full object-contain p-1"
                        />
                      ) : (
                        <Building2 className="size-5 text-primary" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-extrabold text-base text-gray-900 truncate">
                        {emp.companyName}
                      </h3>
                      <p className="text-xs font-semibold text-gray-500 truncate">
                        HR: {emp.user?.fullName} • {emp.city}
                      </p>
                      <p className="text-[11px] text-gray-400 truncate">{emp.user?.email}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <button
                      type="button"
                      onClick={() => toggleVerified(emp)}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        emp.isVerified
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      <ShieldCheck className="size-3" />
                      {emp.isVerified ? "Tasdiqlangan" : "Tasdiqlanmagan"}
                    </button>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-600">
                      {emp.industry}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                    {emp.user?.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="size-3" /> {emp.user.phone}
                      </span>
                    )}
                    {emp.telegram && (
                      <span className="inline-flex items-center gap-1 text-sky-600 font-semibold">
                        <Send className="size-3" /> {emp.telegram}
                      </span>
                    )}
                    {emp.website && (
                      <span className="inline-flex items-center gap-1">
                        <Globe className="size-3" /> {emp.website}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="text-gray-500">
                    Vakansiyalar: <strong className="text-gray-900">{emp._count?.jobs || 0}</strong>
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(emp)}
                      className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                      title="Tahrirlash"
                    >
                      <Edit2 className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(emp.id)}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      title="O'chirish"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
