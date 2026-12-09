"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { Plus, Edit2, Trash2, Save, X, Star, Upload, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { API_BASE_URL, adminFetch, resolveImageUrl, uploadAdminImage } from "@/lib/api";
import { useSiteData } from "@/context/SiteContext";

export default function AdminTestimonials() {
  const { refreshSiteData } = useSiteData();
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<any>({ name: "", role: "", text: "", rating: 5, avatar: "" });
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
      const res = await fetch(`${API_BASE_URL}/api/testimonials`, { cache: "no-store" });
      if (res.ok) setTestimonials(await res.json());
    } catch {
      showStatus("error", "Natijalarni yuklaşda xatolik");
    } finally {
      setLoading(false);
    }
  }, [showStatus]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchData());
  }, [fetchData]);

  const handleSave = async () => {
    if (!formData.name?.trim() || !formData.text?.trim()) {
      showStatus("error", "Ism va fikr matnini kiriting");
      return;
    }
    setSaving(true);
    try {
      const isNew = editingId === -1;
      const endpoint = isNew ? "/api/testimonials" : `/api/testimonials/${editingId}`;
      const method = isNew ? "POST" : "PUT";
      const res = await adminFetch(endpoint, {
        method,
        body: JSON.stringify({
          ...formData,
          avatar: formData.avatar ? formData.avatar.trim() : null,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Saqlaşda xatolik");
      }
      setEditingId(null);
      await fetchData();
      await refreshSiteData();
      showStatus("success", isNew ? "Yangi natija qöşildi!" : "Natija yangilandi!");
    } catch (err: any) {
      showStatus("error", err.message || "Saqlaşda xatolik");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Öçirişni tasdiqlaysizmi?")) return;
    try {
      const res = await adminFetch(`/api/testimonials/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Öçirişda xatolik");
      await fetchData();
      await refreshSiteData();
      showStatus("success", "Öçirildi");
    } catch (err: any) {
      showStatus("error", err.message);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const uploadedUrl = await uploadAdminImage(file);
      setFormData((p: any) => ({ ...p, avatar: uploadedUrl }));
      showStatus("success", "Rasm yuklandi! Endi 'Saqlaş' tugmasini bosing.");
    } catch (err: any) {
      showStatus("error", err.message || "Rasm yuklaşda xatolik");
    } finally {
      setUploading(false);
    }
  };

  const startAdd = () => {
    setEditingId(-1);
    setFormData({ name: "", role: "", text: "", rating: 5, avatar: "" });
  };
  const startEdit = (t: any) => {
    setEditingId(t.id);
    setFormData({ ...t, avatar: t.avatar || "" });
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
          <h1 className="text-3xl font-black text-gray-900">Öquvçilar Natijalari</h1>
          <p className="text-gray-500 mt-1">Öquvçilar va bitiruvçilarning yutuqlarini boşqaring.</p>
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
          <h2 className="text-xl font-black mb-5">
            {editingId === -1 ? "Yangi Natija" : "Natijani tahrirlaş"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            {/* Avatar */}
            <div className="md:col-span-2 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div
                onClick={() => !uploading && fileRef.current?.click()}
                className="size-24 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden cursor-pointer hover:border-primary transition-colors relative shrink-0"
              >
                {uploading ? (
                  <Loader2 className="animate-spin text-primary" />
                ) : formData.avatar ? (
                  <img
                    src={resolveImageUrl(formData.avatar)}
                    className="w-full h-full object-cover"
                    alt=""
                  />
                ) : (
                  <Upload className="text-gray-400" />
                )}
                <input
                  type="file"
                  ref={fileRef}
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </div>
              <div className="flex-1 w-full">
                <label className="block text-xs font-bold text-gray-600 mb-1">
                  Öquvçi rasmi (ixtiyoriy)
                </label>
                <div className="flex gap-2">
                  <input
                    className="flex-1 border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                    value={formData.avatar || ""}
                    onChange={(e) => setFormData((p: any) => ({ ...p, avatar: e.target.value }))}
                    placeholder="/uploads/... yoki https://..."
                  />
                  {formData.avatar && (
                    <button
                      type="button"
                      onClick={() => setFormData((p: any) => ({ ...p, avatar: "" }))}
                      className="px-3 py-2 bg-red-50 text-red-600 rounded-xl text-xs font-bold hover:bg-red-100"
                    >
                      Öçiriş
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Ism Familiya *</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-primary/20 outline-none"
                value={formData.name || ""}
                onChange={(e) => setFormData((p: any) => ({ ...p, name: e.target.value }))}
                placeholder="Ali Valiyev"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Lavozim / Kurs</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-primary/20 outline-none"
                value={formData.role || ""}
                onChange={(e) => setFormData((p: any) => ({ ...p, role: e.target.value }))}
                placeholder="Full-Stack kurs bitiruvçisi"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Reyting (1-5)</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFormData((p: any) => ({ ...p, rating: star }))}
                    className={`size-10 rounded-xl flex items-center justify-center transition-colors ${
                      formData.rating >= star
                        ? "bg-yellow-400 text-white"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    <Star className="size-5" fill={formData.rating >= star ? "currentColor" : "none"} />
                  </button>
                ))}
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-1">Fikr matni *</label>
              <textarea
                className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-primary/20 outline-none h-28 resize-none"
                value={formData.text || ""}
                onChange={(e) => setFormData((p: any) => ({ ...p, text: e.target.value }))}
                placeholder="Bu kursda köp narsalarni örgandim..."
              />
            </div>
          </div>
          <div className="flex gap-3 justify-end">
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

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {testimonials.map((t) => (
          <div
            key={t.id}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="size-12 rounded-full bg-primary/10 overflow-hidden flex items-center justify-center shrink-0">
                  {t.avatar ? (
                    <img
                      src={resolveImageUrl(t.avatar)}
                      alt={t.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-black text-primary text-lg">{t.name[0]}</span>
                  )}
                </div>
                <div>
                  <div className="font-black text-gray-900">{t.name}</div>
                  <div className="text-xs text-gray-500">{t.role}</div>
                </div>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => startEdit(t)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                >
                  <Edit2 className="size-4" />
                </button>
                <button
                  onClick={() => handleDelete(t.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`size-4 ${s <= t.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`}
                />
              ))}
            </div>
            <p className="text-gray-600 text-sm leading-relaxed line-clamp-4">&quot;{t.text}&quot;</p>
          </div>
        ))}
        {testimonials.length === 0 && !editingId && (
          <div className="col-span-3 p-8 text-center text-gray-400 bg-white rounded-2xl border border-gray-100">
            Hali natijalar yöq. &quot;Yangi qöşiş&quot; orqali qöşing.
          </div>
        )}
      </div>
    </div>
  );
}
