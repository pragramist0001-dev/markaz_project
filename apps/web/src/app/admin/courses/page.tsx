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
  Clock,
  Users,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { API_BASE_URL, adminFetch, resolveImageUrl, uploadAdminImage } from "@/lib/api";
import { useSiteData } from "@/context/SiteContext";

const ICON_OPTIONS = ["Monitor", "Layout", "Server", "Smartphone", "BookOpen", "Code", "Users", "Globe"];
const CATEGORY_OPTIONS = ["Dasturlaş", "Mobil", "Data", "Dizayn", "Tillar", "Boşqa"];
const FORMAT_OPTIONS = ["Offline / Online", "Offline", "Online"];
const COLOR_OPTIONS = [
  { label: "Firuzarang (Turquoise)", value: "#009B96" },
  { label: "Sapfir kök", value: "#0F52BA" },
  { label: "Töq sapfir", value: "#082567" },
  { label: "Oçiq akva", value: "#00B8AD" },
  { label: "Binafşa", value: "#9C27B0" },
  { label: "Qizil", value: "#F44336" },
  { label: "Jigarrang", value: "#FF6F00" },
  { label: "Pink", value: "#E91E63" },
];

const emptyForm = {
  name: "",
  duration: "6 oy",
  price: "900 000",
  iconName: "Monitor",
  color: "#009B96",
  students: "0+",
  description: "",
  category: "Dasturlaş",
  format: "Offline / Online",
  fullDescription: "",
  features: "",
  requirements: "",
  image: "",
  isNewCourse: false,
  isNewGroup: false,
};

export default function AdminCourses() {
  const { refreshSiteData } = useSiteData();
  const [courses, setCourses] = useState<any[]>([]);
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
      const res = await fetch(`${API_BASE_URL}/api/courses`, { cache: "no-store" });
      if (res.ok) setCourses(await res.json());
    } catch {
      showStatus("error", "Kurslarni yuklaşda xatolik");
    } finally {
      setLoading(false);
    }
  }, [showStatus]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchData());
  }, [fetchData]);

  const setF = (key: string, val: any) => setForm((p: any) => ({ ...p, [key]: val }));

  const parseArr = (str: string) => {
    try {
      const p = JSON.parse(str);
      return Array.isArray(p) ? p.join("\n") : str;
    } catch {
      return str || "";
    }
  };

  const handleSave = async () => {
    if (!form.name?.trim()) {
      showStatus("error", "Iltimos, kurs nomini kiriting");
      return;
    }
    setSaving(true);
    try {
      const isNew = editingId === -1;
      const endpoint = isNew ? "/api/courses" : `/api/courses/${editingId}`;
      const method = isNew ? "POST" : "PUT";
      const payload = {
        ...form,
        image: form.image ? form.image.trim() : null,
        features: form.features
          ? JSON.stringify(
              form.features
                .split("\n")
                .map((s: string) => s.trim())
                .filter(Boolean)
            )
          : "[]",
        requirements: form.requirements
          ? JSON.stringify(
              form.requirements
                .split("\n")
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
      showStatus("success", isNew ? "Yangi kurs qöşildi!" : "Kurs yangilandi!");
    } catch (err: any) {
      showStatus("error", err.message || "Saqlaşda xatolik yuz berdi");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Öçirişni tasdiqlaysizmi?")) return;
    try {
      const res = await adminFetch(`/api/courses/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Öçirişda xatolik");
      await fetchData();
      await refreshSiteData();
      showStatus("success", "Kurs öçirildi");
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
      showStatus("error", err.message || "Rasmni yuklaşda xatolik");
    } finally {
      setUploading(false);
    }
  };

  const startEdit = (c: any) => {
    setEditingId(c.id);
    setForm({
      ...c,
      image: c.image || "",
      features: parseArr(c.features),
      requirements: parseArr(c.requirements),
    });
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
          <h1 className="text-3xl font-black text-gray-900">Kurslar</h1>
          <p className="text-gray-500 mt-1">
            Kurs nomi, rasm, narx, davomiylik, tavsif va afzalliklarini boşqaring.
          </p>
        </div>
        <button
          onClick={startAdd}
          className="flex items-center justify-center gap-2 bg-primary text-white px-5 py-3 rounded-xl font-bold shadow-lg shadow-primary/30 hover:-translate-y-0.5 transition-all shrink-0"
        >
          <Plus className="size-5" /> Yangi Kurs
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
            {editingId === -1 ? "Yangi Kurs" : `Tahrirlaş: ${form.name}`}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Image */}
            <div className="md:col-span-2 flex flex-col sm:flex-row gap-5 items-start">
              <div
                onClick={() => !uploading && fileRef.current?.click()}
                className="size-28 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 overflow-hidden cursor-pointer hover:border-primary transition-colors flex items-center justify-center relative shrink-0"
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
                  <Upload className="text-gray-400 size-7" />
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUpload}
                />
              </div>
              <div className="flex-1 w-full">
                <label className="block text-xs font-bold text-gray-600 mb-1">
                  Kurs rasmi URL (yoki çapdagi maydonga bosing)
                </label>
                <div className="flex gap-2 mb-3">
                  <input
                    className="flex-1 border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                    value={form.image || ""}
                    onChange={(e) => setF("image", e.target.value)}
                    placeholder="/uploads/course.jpg"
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
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form.isNewCourse)}
                      onChange={(e) => setF("isNewCourse", e.target.checked)}
                      className="accent-red-500 size-4"
                    />
                    <span className="text-sm font-semibold text-red-600">Yangi Kurs belgisi</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form.isNewGroup)}
                      onChange={(e) => setF("isNewGroup", e.target.checked)}
                      className="accent-blue-500 size-4"
                    />
                    <span className="text-sm font-semibold text-blue-600">Yangi Guruh belgisi</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Basic fields */}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Kurs nomi *</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                value={form.name || ""}
                onChange={(e) => setF("name", e.target.value)}
                placeholder="Full-Stack Dasturlaş"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Kategoriya</label>
              <select
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none bg-white"
                value={form.category || "Dasturlaş"}
                onChange={(e) => setF("category", e.target.value)}
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Taʼlim formati</label>
              <select
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none bg-white"
                value={form.format || "Offline / Online"}
                onChange={(e) => setF("format", e.target.value)}
              >
                {FORMAT_OPTIONS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Davomiylik</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                value={form.duration || ""}
                onChange={(e) => setF("duration", e.target.value)}
                placeholder="6 oy"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Narx (söm/oy)</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                value={form.price || ""}
                onChange={(e) => setF("price", e.target.value)}
                placeholder="900 000"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Öquvçilar soni</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                value={form.students || ""}
                onChange={(e) => setF("students", e.target.value)}
                placeholder="120+"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Icon nomi</label>
              <select
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none bg-white"
                value={form.iconName || "Monitor"}
                onChange={(e) => setF("iconName", e.target.value)}
              >
                {ICON_OPTIONS.map((i) => (
                  <option key={i}>{i}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Rang</label>
              <div className="flex gap-2 flex-wrap">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setF("color", c.value)}
                    className={`w-8 h-8 rounded-lg border-2 transition-all ${
                      form.color === c.value ? "border-gray-900 scale-110" : "border-transparent hover:scale-105"
                    }`}
                    style={{ backgroundColor: c.value }}
                    title={c.label}
                  />
                ))}
              </div>
            </div>

            {/* Descriptions */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Qisqa tavsif (kurs kartasida körinadi)
              </label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                value={form.description || ""}
                onChange={(e) => setF("description", e.target.value)}
                placeholder="Noldan boşlab professional darajagaça örganing"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Töliq tavsif (kurs içida körinadi)
              </label>
              <textarea
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none h-24 resize-none"
                value={form.fullDescription || ""}
                onChange={(e) => setF("fullDescription", e.target.value)}
                placeholder="Bu kurs haqida töliq maʼlumot..."
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Kurs afzalliklari (har biri yangi qatorda)
              </label>
              <textarea
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none h-32 resize-none"
                value={form.features || ""}
                onChange={(e) => setF("features", e.target.value)}
                placeholder={"Real loyihalar\nSertifikat\nMentor qöllab-quvvatlash\nJamoa loyihalari"}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                Talablar (har biri yangi qatorda)
              </label>
              <textarea
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none h-32 resize-none"
                value={form.requirements || ""}
                onChange={(e) => setF("requirements", e.target.value)}
                placeholder={"Kompyuter yoki noutbuk\nAsosiy matematika bilimlari\nO'rganishga iştiyoq"}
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

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {courses.map((course) => (
          <div
            key={course.id}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
          >
            <div className="h-1.5 w-full" style={{ backgroundColor: course.color }} />
            {course.image && (
              <div className="h-36 bg-gray-100 overflow-hidden">
                <img
                  src={resolveImageUrl(course.image)}
                  alt={course.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-5">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <div
                      className="size-9 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: course.color + "22" }}
                    >
                      <span className="text-xs font-black" style={{ color: course.color }}>
                        {course.iconName?.[0] || "C"}
                      </span>
                    </div>
                    {course.isNewCourse && (
                      <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded font-bold">
                        YANGI KURS
                      </span>
                    )}
                    {course.isNewGroup && !course.isNewCourse && (
                      <span className="text-[10px] bg-blue-500 text-white px-2 py-0.5 rounded font-bold">
                        YANGI GURUH
                      </span>
                    )}
                  </div>
                  <h3 className="font-black text-gray-900">{course.name}</h3>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                      {course.category}
                    </span>
                    <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-semibold">
                      {course.format || "Offline / Online"}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => startEdit(course)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                  >
                    <Edit2 className="size-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(course.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-gray-500 mb-3 line-clamp-2">
                {course.description || <em className="text-gray-400">Tavsif yöq</em>}
              </p>
              <div className="flex gap-3 text-xs text-gray-500 pt-3 border-t border-gray-100">
                <span className="flex items-center gap-1">
                  <Clock className="size-3" />
                  {course.duration}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="size-3" />
                  {course.students}
                </span>
                <span className="font-bold text-gray-700 ml-auto">{course.price} söm</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      {courses.length === 0 && !editingId && (
        <div className="p-8 text-center text-gray-400 bg-white rounded-2xl border">
          Hali kurs yöq. &quot;Yangi Kurs&quot; tugmasini bosing.
        </div>
      )}
    </div>
  );
}
