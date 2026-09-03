"use client";
import React, { useState, useEffect, useRef } from "react";
import { Plus, Edit2, Trash2, Save, X, Upload, Loader2, Clock, Users } from "lucide-react";

const ICON_OPTIONS = ["Monitor", "Layout", "Server", "Smartphone", "BookOpen", "Code", "Users", "Globe"];
const CATEGORY_OPTIONS = ["Dasturlash", "Mobil", "Data", "Dizayn", "Tillar", "Boshqa"];
const COLOR_OPTIONS = [
  { label: "Yashil", value: "#76C043" }, { label: "To'q yashil", value: "#2E7D32" },
  { label: "Ko'k", value: "#0288D1" }, { label: "Binafsha", value: "#9C27B0" },
  { label: "Qizil", value: "#F44336" }, { label: "To'q ko'k", value: "#1565C0" },
  { label: "Jigarrang", value: "#FF6F00" }, { label: "Pink", value: "#E91E63" },
];

const emptyForm = {
  name: "", duration: "6 oy", price: "900 000", iconName: "Monitor",
  color: "#76C043", students: "0+", description: "", category: "Dasturlash",
  fullDescription: "", features: "", requirements: "", image: null as string | null,
  isNewCourse: false, isNewGroup: false,
};

export default function AdminCourses() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<any>({ ...emptyForm });
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => { fetchData(); }, []);
  const fetchData = async () => {
    const res = await fetch(`${baseUrl}/api/courses`);
    if (res.ok) setCourses(await res.json());
    setLoading(false);
  };

  const setF = (key: string, val: any) => setForm((p: any) => ({ ...p, [key]: val }));

  const parseArr = (str: string) => {
    try { const p = JSON.parse(str); return Array.isArray(p) ? p.join("\n") : str; } catch { return str; }
  };

  const handleSave = async () => {
    const token = localStorage.getItem("admin_token");
    const isNew = editingId === -1;
    const url = isNew ? `${baseUrl}/api/courses` : `${baseUrl}/api/courses/${editingId}`;
    const method = isNew ? "POST" : "PUT";
    const payload = {
      ...form,
      features: form.features ? JSON.stringify(form.features.split("\n").map((s: string) => s.trim()).filter(Boolean)) : "[]",
      requirements: form.requirements ? JSON.stringify(form.requirements.split("\n").map((s: string) => s.trim()).filter(Boolean)) : "[]",
    };
    const res = await fetch(url, {
      method, headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify(payload)
    });
    if (res.ok) { setEditingId(null); fetchData(); }
    else { const e = await res.json(); alert("Xatolik: " + (e.detail || e.error)); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    const token = localStorage.getItem("admin_token");
    await fetch(`${baseUrl}/api/courses/${id}`, { method: "DELETE", headers: { "Authorization": `Bearer ${token}` } });
    fetchData();
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true);
    const token = localStorage.getItem("admin_token");
    const fd = new FormData(); fd.append("file", file);
    const res = await fetch(`${baseUrl}/api/upload`, { method: "POST", headers: { "Authorization": `Bearer ${token}` }, body: fd });
    if (res.ok) { const d = await res.json(); setF("image", `${baseUrl}${d.url}`); }
    setUploading(false);
  };

  const startEdit = (c: any) => {
    setEditingId(c.id);
    setForm({
      ...c,
      features: parseArr(c.features),
      requirements: parseArr(c.requirements),
    });
  };

  const startAdd = () => { setEditingId(-1); setForm({ ...emptyForm }); };

  if (loading) return <div className="text-gray-500 p-8">Yuklanmoqda...</div>;

  const FormView = () => (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-8">
      <h2 className="text-xl font-black mb-6">{editingId === -1 ? "Yangi Kurs" : `Tahrirlash: ${form.name}`}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* Image */}
        <div className="md:col-span-2 flex gap-5 items-start">
          <div onClick={() => fileRef.current?.click()} className="size-28 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 overflow-hidden cursor-pointer hover:border-primary transition-colors flex items-center justify-center relative shrink-0">
            {form.image ? <img src={form.image} alt="" className="w-full h-full object-cover" /> : uploading ? <Loader2 className="animate-spin text-gray-400 size-7" /> : <Upload className="text-gray-400 size-7" />}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-bold text-gray-600 mb-1">Kurs rasmi URL (yoki yuqoridagi tugma)</label>
            <input className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none mb-3" value={form.image || ""} onChange={e => setF("image", e.target.value)} placeholder="/uploads/course.jpg" />
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isNewCourse} onChange={e => setF("isNewCourse", e.target.checked)} className="accent-red-500 size-4" />
                <span className="text-sm font-semibold text-red-600">Yangi Kurs belgisi</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isNewGroup} onChange={e => setF("isNewGroup", e.target.checked)} className="accent-blue-500 size-4" />
                <span className="text-sm font-semibold text-blue-600">Yangi Guruh belgisi</span>
              </label>
            </div>
          </div>
        </div>

        {/* Basic fields */}
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">Kurs nomi *</label>
          <input className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none" value={form.name} onChange={e => setF("name", e.target.value)} placeholder="Full-Stack Dasturlash" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">Kategoriya</label>
          <select className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none bg-white" value={form.category} onChange={e => setF("category", e.target.value)}>
            {CATEGORY_OPTIONS.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">Davomiylik</label>
          <input className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none" value={form.duration} onChange={e => setF("duration", e.target.value)} placeholder="6 oy" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">Narx (so'm/oy)</label>
          <input className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none" value={form.price} onChange={e => setF("price", e.target.value)} placeholder="900 000" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">O'quvchilar soni</label>
          <input className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none" value={form.students} onChange={e => setF("students", e.target.value)} placeholder="120+" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">Icon nomi</label>
          <select className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none bg-white" value={form.iconName} onChange={e => setF("iconName", e.target.value)}>
            {ICON_OPTIONS.map(i => <option key={i}>{i}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">Rang</label>
          <div className="flex gap-2 flex-wrap">
            {COLOR_OPTIONS.map(c => (
              <button key={c.value} type="button" onClick={() => setF("color", c.value)}
                className={`w-8 h-8 rounded-lg border-2 transition-all ${form.color === c.value ? 'border-gray-900 scale-110' : 'border-transparent hover:scale-105'}`}
                style={{ backgroundColor: c.value }} title={c.label} />
            ))}
          </div>
        </div>

        {/* Descriptions */}
        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-gray-600 mb-1">Qisqa tavsif (kurs kartasida ko'rinadi)</label>
          <input className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none" value={form.description} onChange={e => setF("description", e.target.value)} placeholder="Noldan boshlab professional darajagacha o'rganing" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-gray-600 mb-1">To'liq tavsif (kurs ichida ko'rinadi)</label>
          <textarea className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none h-24 resize-none" value={form.fullDescription} onChange={e => setF("fullDescription", e.target.value)} placeholder="Bu kurs haqida to'liq ma'lumot..." />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">Kurs afzalliklari (har biri yangi qatorda)</label>
          <textarea className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none h-32 resize-none" value={form.features} onChange={e => setF("features", e.target.value)} placeholder={"Real loyihalar\nSertifikat\nMentor qo'llab-quvvatlash\nJamoa loyihalari"} />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">Talablar (har biri yangi qatorda)</label>
          <textarea className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none h-32 resize-none" value={form.requirements} onChange={e => setF("requirements", e.target.value)} placeholder={"Kompyuter yoki noutbuk\nAsosiy matematika bilimlari\nO'rganishga ishtiyoq"} />
        </div>
      </div>

      <div className="flex gap-3 justify-end mt-6">
        <button onClick={() => setEditingId(null)} className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-colors"><X className="size-4" /> Bekor</button>
        <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2.5 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 transition-colors"><Save className="size-4" /> Saqlash</button>
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Kurslar</h1>
          <p className="text-gray-500 mt-1">Kurs nomi, narx, davomiylik, tavsif va afzalliklarini to'liq boshqaring.</p>
        </div>
        <button onClick={startAdd} className="flex items-center gap-2 bg-primary text-white px-5 py-3 rounded-xl font-bold shadow-lg shadow-primary/30 hover:-translate-y-0.5 transition-all">
          <Plus className="size-5" /> Yangi Kurs
        </button>
      </div>

      {editingId !== null && <FormView />}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {courses.map(course => (
          <div key={course.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="h-1.5 w-full" style={{ backgroundColor: course.color }} />
            {course.image && <div className="h-36 bg-gray-100 overflow-hidden"><img src={course.image} alt={course.name} className="w-full h-full object-cover" /></div>}
            <div className="p-5">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="size-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: course.color + "22" }}>
                      <span className="text-xs font-black" style={{ color: course.color }}>{course.iconName[0]}</span>
                    </div>
                    {course.isNewCourse && <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded font-bold">YANGI KURS</span>}
                    {course.isNewGroup && !course.isNewCourse && <span className="text-[10px] bg-blue-500 text-white px-2 py-0.5 rounded font-bold">YANGI GURUH</span>}
                  </div>
                  <h3 className="font-black text-gray-900">{course.name}</h3>
                  <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{course.category}</span>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => startEdit(course)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 className="size-4" /></button>
                  <button onClick={() => handleDelete(course.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="size-4" /></button>
                </div>
              </div>
              <p className="text-xs text-gray-500 mb-3 line-clamp-2">{course.description || <em className="text-gray-400">Tavsif yo'q</em>}</p>
              <div className="flex gap-3 text-xs text-gray-500 pt-3 border-t border-gray-100">
                <span className="flex items-center gap-1"><Clock className="size-3" />{course.duration}</span>
                <span className="flex items-center gap-1"><Users className="size-3" />{course.students}</span>
                <span className="font-bold text-gray-700 ml-auto">{course.price} so'm</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      {courses.length === 0 && !editingId && <div className="p-8 text-center text-gray-400 bg-white rounded-2xl border">Hali kurs yo'q. "Yangi Kurs" tugmasini bosing.</div>}
    </div>
  );
}
