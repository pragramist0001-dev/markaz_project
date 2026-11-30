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
  Award,
  Eye,
  Upload,
  Phone,
  Send,
} from "lucide-react";
import { adminFetch, resolveImageUrl, uploadAdminImage } from "@/lib/api";
import { safeJsonParse } from "@/lib/portalApi";
import { DeveloperCvModal } from "@/components/jobs/DeveloperCvModal";

const emptyDevForm = {
  email: "",
  password: "",
  fullName: "",
  phone: "",
  avatar: "",
  title: "Frontend Developer",
  level: "Junior",
  format: "Offline / Online",
  city: "Termiz",
  expectedSalary: "",
  isGraduate: false,
  graduateCourse: "",
  bio: "",
  skillsText: "",
  languagesText: "O'zbek, Ingliz",
  telegram: "",
  github: "",
  linkedin: "",
  portfolioUrl: "",
  isOpenToWork: true,
};

export default function AdminJobsDevelopersPage() {
  const [developers, setDevelopers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null); // -1 = create
  const [form, setForm] = useState<any>({ ...emptyDevForm });
  const [previewDev, setPreviewDev] = useState<any | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const avatarRef = useRef<HTMLInputElement>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState("ALL");

  const showStatus = (type: "ok" | "err", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const loadAll = async () => {
    try {
      const res = await adminFetch("/api/jobs-portal/admin/developers");
      if (res.ok) setDevelopers(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filtered = useMemo(() => {
    return developers.filter((d) => {
      const q = search.trim().toLowerCase();
      const skills = safeJsonParse<string[]>(d.skills, []).join(" ").toLowerCase();
      const matchSearch =
        !q ||
        d.user?.fullName?.toLowerCase().includes(q) ||
        d.user?.email?.toLowerCase().includes(q) ||
        d.title?.toLowerCase().includes(q) ||
        skills.includes(q);
      const matchMode =
        filterMode === "ALL" ||
        (filterMode === "graduates" && d.isGraduate) ||
        (filterMode === "open" && d.isOpenToWork) ||
        (filterMode === "closed" && !d.isOpenToWork);
      return matchSearch && matchMode;
    });
  }, [developers, search, filterMode]);

  const handleOpenNew = () => {
    setEditingId(-1);
    setForm({ ...emptyDevForm });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenEdit = (d: any) => {
    setEditingId(d.id);
    setForm({
      email: d.user?.email || "",
      password: "",
      fullName: d.user?.fullName || "",
      phone: d.user?.phone || "",
      avatar: d.user?.avatar || "",
      title: d.title || "",
      level: d.level || "Junior",
      format: d.format || "Offline / Online",
      city: d.city || "Termiz",
      expectedSalary: d.expectedSalary || "",
      isGraduate: Boolean(d.isGraduate),
      graduateCourse: d.graduateCourse || "",
      bio: d.bio || "",
      skillsText: safeJsonParse<string[]>(d.skills, []).join(", "),
      languagesText: safeJsonParse<string[]>(d.languages, []).join(", "),
      telegram: d.telegram || "",
      github: d.github || "",
      linkedin: d.linkedin || "",
      portfolioUrl: d.portfolioUrl || "",
      isOpenToWork: Boolean(d.isOpenToWork),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadAdminImage(file);
      setForm((p: any) => ({ ...p, avatar: url }));
    } catch (err: any) {
      showStatus("err", err.message || "Rasm yuklashda xatolik");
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
        ? "/api/jobs-portal/admin/developers"
        : `/api/jobs-portal/admin/developers/${editingId}`;
      const payload: any = {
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
        telegram: form.telegram,
        github: form.github,
        linkedin: form.linkedin,
        portfolioUrl: form.portfolioUrl,
        isOpenToWork: form.isOpenToWork,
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
      showStatus("ok", isNew ? "Yangi dasturchi qo'shildi!" : "Dasturchi profili yangilandi!");
    } catch (err: any) {
      showStatus("err", err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleGraduate = async (d: any) => {
    const res = await adminFetch(`/api/jobs-portal/admin/developers/${d.id}`, {
      method: "PUT",
      body: JSON.stringify({ isGraduate: !d.isGraduate }),
    });
    if (res.ok) {
      setDevelopers((prev) =>
        prev.map((item) => (item.id === d.id ? { ...item, isGraduate: !d.isGraduate } : item))
      );
      showStatus(
        "ok",
        !d.isGraduate
          ? "IT Center bitiruvchisi nishoni yoqildi"
          : "IT Center bitiruvchisi nishoni olib tashlandi"
      );
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Dasturchi akkaunti va CV ma'lumotlarini o'chirishni tasdiqlaysizmi?")) return;
    const res = await adminFetch(`/api/jobs-portal/admin/developers/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setDevelopers((prev) => prev.filter((d) => d.id !== id));
      showStatus("ok", "Dasturchi o'chirildi");
    }
  };

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
            Dasturchilar Bazasi (CV)
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Nomzodlarning rezyumelarini tahrirlash, IT Center bitiruvchisi statusini tasdiqlash va yangi dasturchi qo&apos;shish.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenNew}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 self-start"
        >
          <Plus className="size-4" /> Yangi dasturchi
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
            {editingId === -1 ? "Yangi dasturchi qo'shish" : "Dasturchi CV ma'lumotlarini tahrirlash"}
          </h2>

          <div className="flex items-center gap-4">
            <div
              onClick={() => !uploading && avatarRef.current?.click()}
              className="size-16 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 overflow-hidden flex items-center justify-center cursor-pointer hover:border-primary shrink-0"
            >
              {uploading ? (
                <Loader2 className="size-5 animate-spin text-primary" />
              ) : form.avatar ? (
                <img
                  src={resolveImageUrl(form.avatar)}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Upload className="size-5 text-gray-400" />
              )}
              <input
                ref={avatarRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />
            </div>
            <div className="text-xs text-gray-500">
              Profil rasmini yuklash uchun chapdagi katakka bosing.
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
                F.I.Sh. *
              </label>
              <input
                required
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
                Mutaxassislik
              </label>
              <input
                value={form.title}
                onChange={(e) => setForm((p: any) => ({ ...p, title: e.target.value }))}
                className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
              />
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
                value={form.format}
                onChange={(e) => setForm((p: any) => ({ ...p, format: e.target.value }))}
                className="w-full h-11 border border-gray-200 rounded-xl px-3 text-sm bg-white"
              >
                {["Offline / Online", "Offline", "Online", "Hybrid"].map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Kutilayotgan maosh
              </label>
              <input
                value={form.expectedSalary}
                onChange={(e) => setForm((p: any) => ({ ...p, expectedSalary: e.target.value }))}
                placeholder="5 000 000 so'm"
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
                Telegram (@username)
              </label>
              <input
                value={form.telegram}
                onChange={(e) => setForm((p: any) => ({ ...p, telegram: e.target.value }))}
                className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Bitirgan kursi (IT Center)
              </label>
              <input
                value={form.graduateCourse}
                onChange={(e) => setForm((p: any) => ({ ...p, graduateCourse: e.target.value }))}
                placeholder="Full-Stack (Node.js + React)"
                className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
              />
            </div>

            <div className="md:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Texnologiyalar / Skills (vergul bilan)
              </label>
              <input
                value={form.skillsText}
                onChange={(e) => setForm((p: any) => ({ ...p, skillsText: e.target.value }))}
                placeholder="React, Next.js, TypeScript, Tailwind CSS"
                className="w-full h-11 border border-gray-200 rounded-xl px-3.5 text-sm bg-white"
              />
            </div>
            <div className="md:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Qisqacha bio
              </label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm((p: any) => ({ ...p, bio: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm h-20 resize-none bg-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm font-bold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isGraduate}
                onChange={(e) => setForm((p: any) => ({ ...p, isGraduate: e.target.checked }))}
                className="accent-primary size-4"
              />
              IT Center bitiruvchisi (Tasdiqlangan)
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-bold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isOpenToWork}
                onChange={(e) => setForm((p: any) => ({ ...p, isOpenToWork: e.target.checked }))}
                className="accent-primary size-4"
              />
              Ish izlamoqda (Katalogda ko&apos;rinsin)
            </label>
          </div>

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
            placeholder="Ism, email, lavozim yoki texnologiya bo'yicha qidirish..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-gray-200 text-sm outline-none focus:border-primary"
          />
        </div>
        <select
          value={filterMode}
          onChange={(e) => setFilterMode(e.target.value)}
          className="h-10 rounded-xl border border-gray-200 px-3 text-xs font-bold text-gray-700 bg-white"
        >
          <option value="ALL">Barcha dasturchilar ({developers.length})</option>
          <option value="graduates">Faqat IT Center bitiruvchilari</option>
          <option value="open">Ish izlayotganlar</option>
          <option value="closed">Ish qidirmayotganlar</option>
        </select>
      </div>

      {loading ? (
        <div className="py-16 flex items-center justify-center text-gray-400 gap-2">
          <Loader2 className="size-6 animate-spin text-primary" /> Yuklanmoqda...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-gray-400 text-sm">
          Dasturchilar topilmadi.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((dev) => {
            const avatarUrl = resolveImageUrl(dev.user?.avatar);
            const skills = safeJsonParse<string[]>(dev.skills, []);
            return (
              <div
                key={dev.id}
                className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start gap-3 mb-3">
                    <div className="size-12 rounded-xl bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center shrink-0">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={dev.user?.fullName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="font-black text-primary">
                          {(dev.user?.fullName || "D").charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-extrabold text-base text-gray-900 truncate">
                        {dev.user?.fullName}
                      </h3>
                      <p className="text-xs font-bold text-primary truncate">
                        {dev.title || "IT Mutaxassis"} • {dev.level}
                      </p>
                      <p className="text-[11px] text-gray-400 truncate">{dev.user?.email}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-3">
                    <button
                      type="button"
                      onClick={() => toggleGraduate(dev)}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        dev.isGraduate
                          ? "bg-primary/10 text-primary"
                          : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                      }`}
                    >
                      <Award className="size-3" />
                      {dev.isGraduate ? "Bitiruvchi ✓" : "Bitiruvchi qilish"}
                    </button>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        dev.isOpenToWork
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {dev.isOpenToWork ? "Ochiq" : "Yopiq"}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-2">
                    {skills.slice(0, 4).map((sk, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-semibold"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs text-gray-500 mt-2">
                    {dev.user?.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="size-3" /> {dev.user.phone}
                      </span>
                    )}
                    {dev.telegram && (
                      <span className="inline-flex items-center gap-1 text-sky-600 font-semibold">
                        <Send className="size-3" /> {dev.telegram}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="font-bold text-gray-900">
                    {dev.expectedSalary || "Kelishiladi"}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setPreviewDev(dev)}
                      className="p-2 rounded-lg text-gray-600 hover:bg-gray-100"
                      title="To'liq CV ko'rish"
                    >
                      <Eye className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(dev)}
                      className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                      title="Tahrirlash"
                    >
                      <Edit2 className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(dev.id)}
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

      <DeveloperCvModal developer={previewDev} onClose={() => setPreviewDev(null)} />
    </div>
  );
}
