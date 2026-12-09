"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  Upload,
  Loader2,
  Calendar,
  Clock,
  Eye,
  CheckCircle2,
  AlertCircle,
  Star,
} from "lucide-react";
import { adminFetch, resolveImageUrl, uploadAdminImage } from "@/lib/api";

const BLOG_CATEGORIES = ["Tadbirlar", "Yangiliklar", "Master-klass", "Maslahatlar", "Bitiruvçilar"];

const emptyForm = {
  title: "",
  slug: "",
  category: "Tadbirlar",
  eventDate: "",
  readTime: "4 daqiqa",
  author: "IT Center Jamoasi",
  excerpt: "",
  content: "",
  image: "",
  isFeatured: false,
  isPublished: true,
};

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<any[]>([]);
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

  const fetchPosts = useCallback(async () => {
    try {
      const res = await adminFetch("/api/blog/admin/all");
      if (res.ok) setPosts(await res.json());
    } catch {
      showStatus("error", "Blog postlarini yuklaşda xatolik");
    } finally {
      setLoading(false);
    }
  }, [showStatus]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchPosts());
  }, [fetchPosts]);

  const setF = (key: string, val: any) => setForm((p: any) => ({ ...p, [key]: val }));

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadAdminImage(file);
      setF("image", url);
      showStatus("success", "Rasm yuklandi! Endi 'Saqlaş' tugmasini bosing.");
    } catch (err: any) {
      showStatus("error", err.message || "Rasm yuklaşda xatolik");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!form.title?.trim()) {
      showStatus("error", "Iltimos, sarlavha kiriting");
      return;
    }
    setSaving(true);
    try {
      const isNew = editingId === -1;
      const endpoint = isNew ? "/api/blog" : `/api/blog/${editingId}`;
      const method = isNew ? "POST" : "PUT";
      const res = await adminFetch(endpoint, {
        method,
        body: JSON.stringify({
          ...form,
          image: form.image ? form.image.trim() : null,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || err.error || "Saqlaşda xatolik");
      }
      setEditingId(null);
      await fetchPosts();
      showStatus("success", isNew ? "Yangi maqola qöşildi!" : "Maqola yangilandi!");
    } catch (err: any) {
      showStatus("error", err.message || "Saqlaşda xatolik");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Uşbu maqolani öçirişni tasdiqlaysizmi?")) return;
    try {
      const res = await adminFetch(`/api/blog/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Öçirişda xatolik");
      await fetchPosts();
      showStatus("success", "Maqola öçirildi");
    } catch (err: any) {
      showStatus("error", err.message);
    }
  };

  const startAdd = () => {
    setEditingId(-1);
    setForm({
      ...emptyForm,
      eventDate: new Date().toLocaleDateString("uz-UZ", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startEdit = (post: any) => {
    setEditingId(post.id);
    setForm({
      ...post,
      image: post.image || "",
      eventDate: post.eventDate || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) {
    return (
      <div className="p-8 text-gray-500 flex items-center gap-2">
        <Loader2 className="size-5 animate-spin text-primary" /> Yuklanmoqda...
      </div>
    );
  }

  return (
    <div className="max-w-6xl">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Blog & Tadbirlar</h1>
          <p className="text-gray-500 mt-1">
            Markazdagi tadbirlar, master-klasslar, yangiliklar va foydali maqolalarni joylang.
          </p>
        </div>
        <button
          onClick={startAdd}
          className="flex items-center justify-center gap-2 bg-primary text-white px-5 py-3 rounded-xl font-bold shadow-lg shadow-primary/25 hover:-translate-y-0.5 transition-all shrink-0"
        >
          <Plus className="size-5" /> Yangi maqola / tadbir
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
            {editingId === -1 ? "Yangi Maqola / Tadbir" : `Tahrirlaş: ${form.title}`}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Image */}
            <div className="md:col-span-2 flex flex-col sm:flex-row gap-5 items-start">
              <div
                onClick={() => !uploading && fileRef.current?.click()}
                className="w-full sm:w-48 h-32 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 overflow-hidden cursor-pointer hover:border-primary transition-colors flex items-center justify-center shrink-0"
              >
                {uploading ? (
                  <Loader2 className="animate-spin text-primary size-7" />
                ) : form.image ? (
                  <img
                    src={resolveImageUrl(form.image)}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center text-gray-400">
                    <Upload className="size-6 mx-auto mb-1" />
                    <span className="text-xs font-semibold">Muqova rasmi</span>
                  </div>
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
                  <label className="block text-xs font-bold text-gray-600 mb-1">
                    Rasm URL (yoki çapdagi maydonga bosing)
                  </label>
                  <div className="flex gap-2">
                    <input
                      className="flex-1 border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                      value={form.image || ""}
                      onChange={(e) => setF("image", e.target.value)}
                      placeholder="/uploads/... yoki /hero1.jpg"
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

                <div className="flex flex-wrap gap-5 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form.isFeatured)}
                      onChange={(e) => setF("isFeatured", e.target.checked)}
                      className="accent-amber-500 size-4"
                    />
                    <span className="text-sm font-semibold text-amber-700">
                      Asosiy (Featured) maqola
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form.isPublished)}
                      onChange={(e) => setF("isPublished", e.target.checked)}
                      className="accent-green-600 size-4"
                    />
                    <span className="text-sm font-semibold text-green-700">
                      Saytda körsatiş (Chop etilgan)
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-600 mb-1">Sarlavha *</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary/20"
                value={form.title || ""}
                onChange={(e) => setF("title", e.target.value)}
                placeholder="IT Centerda navbatdagi Hackathon bölib ötdi"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Bölim (Kategoriya)</label>
              <select
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-primary/20"
                value={form.category || "Tadbirlar"}
                onChange={(e) => setF("category", e.target.value)}
              >
                {BLOG_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Sana (Tadbir / Naşr sanasi)</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                value={form.eventDate || ""}
                onChange={(e) => setF("eventDate", e.target.value)}
                placeholder="30 Noyabr, 2026"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Muallif</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                value={form.author || ""}
                onChange={(e) => setF("author", e.target.value)}
                placeholder="IT Center Jamoasi"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Öqiş vaqti</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                value={form.readTime || ""}
                onChange={(e) => setF("readTime", e.target.value)}
                placeholder="4 daqiqa"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Qisqa tavsif (Karta körinişida çiqadi)
              </label>
              <textarea
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm h-20 resize-none outline-none focus:ring-2 focus:ring-primary/20"
                value={form.excerpt || ""}
                onChange={(e) => setF("excerpt", e.target.value)}
                placeholder="Tadbir yoki maqola haqida 1-2 jumlalik qisqa maʼlumot..."
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Töliq maqola matni
              </label>
              <textarea
                className="w-full border border-gray-200 rounded-xl p-3 text-sm h-52 outline-none focus:ring-2 focus:ring-primary/20"
                value={form.content || ""}
                onChange={(e) => setF("content", e.target.value)}
                placeholder="Maqola matnini yozing..."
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

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {posts.map((post) => (
          <div
            key={post.id}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col"
          >
            <div className="h-44 bg-gray-100 relative overflow-hidden">
              {post.image ? (
                <img
                  src={resolveImageUrl(post.image)}
                  alt={post.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs font-semibold">
                  Rasm yöq
                </div>
              )}
              <div className="absolute top-3 left-3 flex gap-1.5">
                <span className="text-[11px] font-bold bg-white/95 text-gray-900 px-2.5 py-1 rounded-md shadow-sm">
                  {post.category}
                </span>
                {post.isFeatured && (
                  <span className="text-[11px] font-bold bg-amber-400 text-slate-950 px-2 py-1 rounded-md inline-flex items-center gap-1 shadow-sm">
                    <Star className="size-3 fill-current" /> Asosiy
                  </span>
                )}
              </div>
              {!post.isPublished && (
                <span className="absolute bottom-3 left-3 text-[10px] font-bold bg-gray-900/80 text-white px-2.5 py-1 rounded-md">
                  Qoralama (Yaşirin)
                </span>
              )}
            </div>

            <div className="p-5 flex-1 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Calendar className="size-3.5" />
                  {post.eventDate || new Date(post.createdAt).toLocaleDateString("uz-UZ")}
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => startEdit(post)}
                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                    title="Tahrirlaş"
                  >
                    <Edit2 className="size-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(post.id)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                    title="Öçiriş"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>

              <h3 className="font-bold text-gray-900 text-base leading-snug mb-2 line-clamp-2">
                {post.title}
              </h3>
              <p className="text-xs text-gray-500 line-clamp-2 mb-4 flex-1">
                {post.excerpt || "Qisqa tavsif kiritilmagan"}
              </p>

              <div className="flex items-center justify-between text-xs text-gray-400 pt-3 border-t border-gray-100">
                <span className="flex items-center gap-1">
                  <Clock className="size-3.5" /> {post.readTime}
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="size-3.5" /> {post.views || 0} körilgan
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {posts.length === 0 && !editingId && (
        <div className="p-10 text-center text-gray-400 bg-white rounded-2xl border">
          Hali blog maqolalari yöq. &quot;Yangi maqola / tadbir&quot; tugmasini bosing.
        </div>
      )}
    </div>
  );
}
