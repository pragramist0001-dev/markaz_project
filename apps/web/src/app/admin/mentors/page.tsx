"use client";
import React, { useState, useEffect, useRef } from "react";
import { Plus, Edit2, Trash2, Save, X, Upload, Loader2 } from "lucide-react";

const emptyForm = {
  name: "", role: "", tag: "", experience: "1+ yil", students: "0+",
  colorGradient: "from-[#76C043] to-[#4CAF50]", image: null as string | null,
  fullDesc: "", skills: "", courses: "", rating: "5.0",
  github: "", instagram: "", telegram: "", email: "",
};

export default function AdminMentors() {
  const [mentors, setMentors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<any>({ ...emptyForm });
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => { fetchData(); }, []);
  const fetchData = async () => {
    const res = await fetch(`${baseUrl}/api/mentors`);
    if (res.ok) setMentors(await res.json());
    setLoading(false);
  };

  const setF = (key: string, val: any) => setForm((p: any) => ({ ...p, [key]: val }));

  const handleSave = async () => {
    const token = localStorage.getItem("admin_token");
    const isNew = editingId === -1;
    const url = isNew ? `${baseUrl}/api/mentors` : `${baseUrl}/api/mentors/${editingId}`;
    const method = isNew ? "POST" : "PUT";
    const payload = {
      ...form,
      skills: form.skills ? JSON.stringify(form.skills.split(",").map((s: string) => s.trim()).filter(Boolean)) : "[]",
      courses: form.courses ? JSON.stringify(form.courses.split(",").map((s: string) => s.trim()).filter(Boolean)) : "[]",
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
    await fetch(`${baseUrl}/api/mentors/${id}`, { method: "DELETE", headers: { "Authorization": `Bearer ${token}` } });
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

  const startEdit = (m: any) => {
    setEditingId(m.id);
    const skills = (() => { try { const p = JSON.parse(m.skills); return Array.isArray(p) ? p.join(", ") : m.skills; } catch { return m.skills; } })();
    const courses = (() => { try { const p = JSON.parse(m.courses); return Array.isArray(p) ? p.join(", ") : m.courses; } catch { return m.courses; } })();
    setForm({ ...m, skills, courses });
  };

  const startAdd = () => { setEditingId(-1); setForm({ ...emptyForm }); };

  if (loading) return <div className="text-gray-500 p-8">Yuklanmoqda...</div>;

  const FormView = () => (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-8">
      <h2 className="text-xl font-black mb-6">{editingId === -1 ? "Yangi Mentor" : `Tahrirlash: ${form.name}`}</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Image */}
        <div className="md:col-span-2 flex gap-6 items-start">
          <div onClick={() => fileRef.current?.click()} className="size-32 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 overflow-hidden cursor-pointer hover:border-primary transition-colors flex items-center justify-center relative shrink-0">
            {form.image ? <img src={form.image} alt="" className="w-full h-full object-cover" /> : uploading ? <Loader2 className="animate-spin text-gray-400 size-8" /> : <Upload className="text-gray-400 size-8" />}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
          </div>
          <div className="flex-1 space-y-3">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Rasm URL (yoki yuqoridagi tugmani bosing)</label>
              <input className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none" value={form.image || ""} onChange={e => setF("image", e.target.value)} placeholder="https://... yoki /uploads/..." />
            </div>
          </div>
        </div>

        {/* Basic */}
        {[["name","Ism","Ali Valiyev"],["role","Mutaxassislik","Mobile Developer"],["tag","Texnologiyalar (qisqa)","Flutter & Dart"],["rating","Reyting","5.0"],["experience","Tajriba","3+ yil"],["students","O'quvchilar soni","120+"]].map(([key, label, placeholder]) => (
          <div key={key}>
            <label className="block text-xs font-bold text-gray-600 mb-1">{label}</label>
            <input className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none" value={(form as any)[key] || ""} onChange={e => setF(key, e.target.value)} placeholder={placeholder as string} />
          </div>
        ))}

        {/* Longer fields */}
        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-gray-600 mb-1">Ko'nikmalar (vergul bilan ajratilib yozing)</label>
          <input className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none" value={form.skills} onChange={e => setF("skills", e.target.value)} placeholder="Flutter, Dart, Firebase, REST API, Git" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-gray-600 mb-1">O'tadigan kurslar (vergul bilan ajratilib)</label>
          <input className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none" value={form.courses} onChange={e => setF("courses", e.target.value)} placeholder="Flutter, Mobile App, iOS, Android" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-bold text-gray-600 mb-1">Men haqimda (to'liq tavsif)</label>
          <textarea className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none h-24 resize-none" value={form.fullDesc} onChange={e => setF("fullDesc", e.target.value)} placeholder="Men ... yillik tajribaga ega dasturchi bo'lib, ..." />
        </div>

        {/* Socials */}
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">GitHub URL</label>
          <input className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none" value={form.github || ""} onChange={e => setF("github", e.target.value)} placeholder="https://github.com/username" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">Instagram URL</label>
          <input className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none" value={form.instagram || ""} onChange={e => setF("instagram", e.target.value)} placeholder="https://instagram.com/username" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">Telegram URL</label>
          <input className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none" value={form.telegram || ""} onChange={e => setF("telegram", e.target.value)} placeholder="https://t.me/username" />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1">Email</label>
          <input className="w-full border border-gray-200 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-primary/20 outline-none" value={form.email || ""} onChange={e => setF("email", e.target.value)} placeholder="mentor@itcenter.uz" />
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
          <h1 className="text-3xl font-black text-gray-900">Mentorlar</h1>
          <p className="text-gray-500 mt-1">To'liq mentor ma'lumotlari, rasmlar, ijtimoiy tarmoqlar va ko'nikmalar.</p>
        </div>
        <button onClick={startAdd} className="flex items-center gap-2 bg-primary text-white px-5 py-3 rounded-xl font-bold shadow-lg shadow-primary/30 hover:-translate-y-0.5 transition-all">
          <Plus className="size-5" /> Yangi qo'shish
        </button>
      </div>

      {editingId !== null && <FormView />}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {mentors.map(m => {
          let skills: string[] = [];
          try { const p = JSON.parse(m.skills); skills = Array.isArray(p) ? p : []; } catch {}
          return (
            <div key={m.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="h-44 relative bg-gray-100">
                {m.image ? <img src={m.image} alt={m.name} className="w-full h-full object-cover" /> :
                  <div className={`w-full h-full bg-gradient-to-br ${m.colorGradient} flex items-center justify-center`}>
                    <span className="text-white font-black text-5xl">{m.name[0]}</span>
                  </div>}
                <div className="absolute top-2 right-2 flex gap-1.5">
                  <button onClick={() => startEdit(m)} className="p-2 bg-white/90 backdrop-blur text-blue-600 rounded-lg hover:bg-white shadow-sm"><Edit2 className="size-3.5" /></button>
                  <button onClick={() => handleDelete(m.id)} className="p-2 bg-white/90 backdrop-blur text-red-600 rounded-lg hover:bg-white shadow-sm"><Trash2 className="size-3.5" /></button>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-black text-xl">{m.name}</h3>
                    <p className="text-primary font-semibold text-sm">{m.role}</p>
                  </div>
                  <span className="text-xs bg-yellow-100 text-yellow-700 font-bold px-2 py-1 rounded-lg shrink-0">⭐ {m.rating}</span>
                </div>
                <p className="text-xs text-gray-500 mb-3 line-clamp-2">{m.fullDesc || <em className="text-gray-400">Tavsif yo'q</em>}</p>
                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {skills.slice(0, 4).map((s: string) => <span key={s} className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">{s}</span>)}
                    {skills.length > 4 && <span className="text-xs text-gray-400">+{skills.length - 4}</span>}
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
      {mentors.length === 0 && !editingId && <div className="p-8 text-center text-gray-400 bg-white rounded-2xl border">Hali mentor yo'q.</div>}
    </div>
  );
}
