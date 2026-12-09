"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { Plus, Edit2, Trash2, Save, X, Upload, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { API_BASE_URL, adminFetch, resolveImageUrl, uploadAdminImage } from "@/lib/api";
import { useSiteData } from "@/context/SiteContext";

const emptyForm = {
  name: "",
  role: "",
  tag: "",
  experience: "1+ yil",
  students: "0+",
  colorGradient: "from-[#009B96] to-[#0F52BA]",
  image: "",
  fullDesc: "",
  skills: "",
  courses: "",
  rating: "5.0",
  github: "",
  instagram: "",
  telegram: "",
  email: "",
};

export default function AdminMentors() {
  const { refreshSiteData } = useSiteData();
  const [mentors, setMentors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<any>({ ...emptyForm });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const showStatus = useCallback((type: "success" | "error", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4000);
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/mentors`, { cache: "no-store" });
      if (res.ok) setMentors(await res.json());
    } catch {
      showStatus("error", "Mentorlarni yuklaşda xatolik");
    } finally {
      setLoading(false);
    }
  }, [showStatus]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchData());
  }, [fetchData]);

  const setF = (key: string, val: any) => setForm((p: any) => ({ ...p, [key]: val }));

  const handleSave = async () => {
    if (!form.name?.trim()) {
      showStatus("error", "Iltimos, mentor ismini kiriting");
      return;
    }
    setSaving(true);
    try {
      const isNew = editingId === -1;
      const endpoint = isNew ? "/api/mentors" : `/api/mentors/${editingId}`;
      const method = isNew ? "POST" : "PUT";
      const payload = {
        ...form,
        image: form.image ? form.image.trim() : null,
        skills: form.skills
          ? JSON.stringify(
              form.skills
                .split(",")
                .map((s: string) => s.trim())
                .filter(Boolean)
            )
          : "[]",
        courses: form.courses
          ? JSON.stringify(
              form.courses
                .split(",")
                .map((s: string) => s.trim())
                .filter(Boolean)
            )
          : "[]",
      };
      const res = await adminFetch(endpoint, {
        method,
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e.detail || e.error || "Saqlaşda xatolik");
      }
      setEditingId(null);
      await fetchData();
      await refreshSiteData();
      showStatus("success", isNew ? "Yangi mentor qöşildi!" : "Mentor maʼlumotlari saqlandi!");
    } catch (err: any) {
      showStatus("error", err.message || "Saqlaşda xatolik");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Öçirişni tasdiqlaysizmi?")) return;
    try {
      const res = await adminFetch(`/api/mentors/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Öçirişda xatolik");
      await fetchData();
      await refreshSiteData();
      showStatus("success", "Mentor öçirildi");
    } catch (err: any) {
      showStatus("error", err.message);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const uploadedUrl = await uploadAdminImage(file);
      setF("image", uploadedUrl);
      showStatus("success", "Rasm yuklandi! Endi 'Saqlaş' tugmasini bosing.");
    } catch (err: any) {
      showStatus("error", err.message || "Rasm yuklaşda xatolik");
    } finally {
      setUploading(false);
    }
  };

  const startEdit = (m: any) => {
    setEditingId(m.id);
    const skills = (() => {
      try {
        const p = JSON.parse(m.skills);
        return Array.isArray(p) ? p.join(", ") : m.skills;
      } catch {
        return m.skills || "";
      }
    })();
    const courses = (() => {
      try {
        const p = JSON.parse(m.courses);
        return Array.isArray(p) ? p.join(", ") : m.courses;
      } catch {
        return m.courses || "";
      }
    })();
    setForm({ ...m, image: m.image || "", skills, courses });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startAdd = () => {
    setEditingId(-1);
    setForm({ ...emptyForm });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="text-gray-500 p-8 flex items-center gap-2">
        <Loader2 className="size-5 animate-spin text-primary" /> Yuklanmoqda...
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Mentorlar</h1>
          <p className="text-gray-500 mt-1">
            Töliq mentor maʼlumotlari, rasmlar, ijtimoiy tarmoqlar va könikmalar.
          </p>
        </div>
        <button
          onClick={startAdd}
          className="flex items-center justify-center gap-2 bg-primary text-white px-5 py-3 rounded-xl font-bold shadow-lg shadow-primary/30 hover:-translate-y-0.5 transition-all shrink-0"
        >
          <Plus className="size-5" /> Yangi qöşiş
        </button>
      </div>

      {statusMsg && (
        <div
          className={`mb-6 p-4 rounded-xl border flex items-center gap-3 font-semibold text-sm ${
            statusMsg.type === "success"
              ? "bg-green-50 border-green-200 text-green-700"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {statusMsg.type === "success" ? (
            <CheckCircle2 className="size-5 shrink-0" />
          ) : (
            <AlertCircle className="size-5 shrink-0" />
          )}
          {statusMsg.text}
        </div>
      )}

      {editingId !== null && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-8">
          <h2 className="text-xl font-black mb-6">
            {editingId === -1 ? "Yangi Mentor" : `Tahrirlaş: ${form.name}`}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Image */}
            <div className="md:col-span-2 flex flex-col sm:flex-row gap-6 items-start">
              <div
                onClick={() => !uploading && fileRef.current?.click()}
                className="size-32 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 overflow-hidden cursor-pointer hover:border-primary transition-colors flex items-center justify-center relative shrink-0"
              >
                {uploading ? (
                  <Loader2 className="animate-spin text-primary size-8" />
                ) : form.image ? (
                  <img
                    src={resolveImageUrl(form.image)}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Upload className="text-gray-400 size-8" />
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUpload}
                />
              </div>
              <div className="flex-1 w-full space-y-3">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">
                    Rasm URL (yoki çapdagi maydonga bosing)
                  </label>
                  <div className="flex gap-2">
                    <input
                      className="flex-1 border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                      value={form.image || ""}
                      onChange={(e) => setF("image", e.target.value)}
                      placeholder="/uploads/... yoki https://..."
                    />
                    {form.image && (
                      <button
                        type="button"
                        onClick={() => setF("image", "")}
                        className="px-3 py-2 bg-red-50 text-red-600 rounded-xl text-xs font-bold hover:bg-red-100"
                      >
                        Öçiriş
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Basic */}
            {[
              ["name", "Ism *", "Ali Valiyev"],
              ["role", "Mutaxassislik", "Mobile Developer"],
              ["tag", "Texnologiyalar (qisqa)", "Flutter & Dart"],
              ["rating", "Reyting", "5.0"],
              ["experience", "Tajriba", "3+ yil"],
              ["students", "Öquvçilar soni", "120+"],
            ].map(([key, label, placeholder]) => (
              <div key={key}>
                <label className="block text-xs font-bold text-gray-600 mb-1">{label}</label>
                <input
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  value={form[key] || ""}
                  onChange={(e) => setF(key, e.target.value)}
                  placeholder={placeholder}
                />
              </div>
            ))}

            {/* Longer fields */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Könikmalar (vergul bilan ajratib yozing)
              </label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                value={form.skills || ""}
                onChange={(e) => setF("skills", e.target.value)}
                placeholder="Flutter, Dart, Firebase, REST API, Git"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Ötadigan kurslar (vergul bilan ajratib)
              </label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                value={form.courses || ""}
                onChange={(e) => setF("courses", e.target.value)}
                placeholder="Flutter, Mobile App, iOS, Android"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Men haqimda (töliq tavsif)
              </label>
              <textarea
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none h-24 resize-none"
                value={form.fullDesc || ""}
                onChange={(e) => setF("fullDesc", e.target.value)}
                placeholder="Men ... yillik tajribaga ega dasturçi bölib, ..."
              />
            </div>

            {/* Socials */}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">GitHub URL</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                value={form.github || ""}
                onChange={(e) => setF("github", e.target.value)}
                placeholder="https://github.com/username"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Instagram URL</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                value={form.instagram || ""}
                onChange={(e) => setF("instagram", e.target.value)}
                placeholder="https://instagram.com/username"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Telegram URL</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                value={form.telegram || ""}
                onChange={(e) => setF("telegram", e.target.value)}
                placeholder="https://t.me/username"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Email</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                value={form.email || ""}
                onChange={(e) => setF("email", e.target.value)}
                placeholder="mentor@itcenter.uz"
              />
            </div>
          </div>

          <div className="flex gap-3 justify-end mt-6">
            <button
              onClick={() => setEditingId(null)}
              className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-colors"
            >
              <X className="size-4" /> Bekor
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 transition-colors disabled:opacity-50"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Saqlaş
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {mentors.map((m) => {
          let skills: string[] = [];
          try {
            const p = JSON.parse(m.skills);
            skills = Array.isArray(p) ? p : [];
          } catch {}
          return (
            <div
              key={m.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
            >
              <div className="h-44 relative bg-gray-100">
                {m.image ? (
                  <img
                    src={resolveImageUrl(m.image)}
                    alt={m.name}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div
                    className={`w-full h-full bg-gradient-to-br ${m.colorGradient} flex items-center justify-center`}
                  >
                    <span className="text-white font-black text-5xl">{m.name[0]}</span>
                  </div>
                )}
                <div className="absolute top-2 right-2 flex gap-1.5">
                  <button
                    onClick={() => startEdit(m)}
                    className="p-2 bg-white/90 backdrop-blur text-blue-600 rounded-lg hover:bg-white shadow-sm"
                  >
                    <Edit2 className="size-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(m.id)}
                    className="p-2 bg-white/90 backdrop-blur text-red-600 rounded-lg hover:bg-white shadow-sm"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-black text-xl">{m.name}</h3>
                    <p className="text-primary font-semibold text-sm">{m.role}</p>
                  </div>
                  <span className="text-xs bg-yellow-100 text-yellow-700 font-bold px-2 py-1 rounded-lg shrink-0">
                    ⭐ {m.rating}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mb-3 line-clamp-2">
                  {m.fullDesc || <em className="text-gray-400">Tavsif yöq</em>}
                </p>
                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {skills.slice(0, 4).map((s: string) => (
                      <span
                        key={s}
                        className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold"
                      >
                        {s}
                      </span>
                    ))}
                    {skills.length > 4 && (
                      <span className="text-xs text-gray-400">+{skills.length - 4}</span>
                    )}
                  </div>
                )}
                <div className="mt-3 pt-3 border-t border-gray-100 flex gap-4 text-xs text-gray-500">
                  <span>📅 {m.experience}</span>
                  <span>👥 {m.students}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {mentors.length === 0 && !editingId && (
        <div className="p-8 text-center text-gray-400 bg-white rounded-2xl border">
          Hali mentor yöq.
        </div>
      )}
    </div>
  );
}
