"use client";
import React, { useState, useEffect, useRef } from "react";
import { Plus, Edit2, Trash2, Save, X, Star, Upload, Loader2 } from "lucide-react";

export default function AdminTestimonials() {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<any>({ name: "", role: "", text: "", rating: 5, avatar: null });
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => { fetchData(); }, []);
  const fetchData = async () => {
    const res = await fetch(`${baseUrl}/api/testimonials`);
    if (res.ok) setTestimonials(await res.json());
    setLoading(false);
  };

  const handleSave = async () => {
    const token = localStorage.getItem("admin_token");
    const isNew = editingId === -1;
    const url = isNew ? `${baseUrl}/api/testimonials` : `${baseUrl}/api/testimonials/${editingId}`;
    const method = isNew ? "POST" : "PUT";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify(formData)
    });
    if (res.ok) { setEditingId(null); fetchData(); }
    else alert("Saqlashda xatolik");
  };

  const handleDelete = async (id: number) => {
    if (!confirm("O'chirishni tasdiqlaysizmi?")) return;
    const token = localStorage.getItem("admin_token");
    await fetch(`${baseUrl}/api/testimonials/${id}`, { method: "DELETE", headers: { "Authorization": `Bearer ${token}` } });
    fetchData();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true);
    const token = localStorage.getItem("admin_token");
    const fd = new FormData(); fd.append("file", file);
    const res = await fetch(`${baseUrl}/api/upload`, { method: "POST", headers: { "Authorization": `Bearer ${token}` }, body: fd });
    if (res.ok) { const d = await res.json(); setFormData((p: any) => ({ ...p, avatar: `${baseUrl}${d.url}` })); }
    setUploading(false);
  };

  const startAdd = () => { setEditingId(-1); setFormData({ name: "", role: "", text: "", rating: 5, avatar: null }); };
  const startEdit = (t: any) => { setEditingId(t.id); setFormData({ ...t }); };

  if (loading) return <div className="text-gray-500 p-8">Yuklanmoqda...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900">O'quvchilar Natijalari</h1>
          <p className="text-gray-500 mt-1">O'quvchilar va bitiruvchilarning yutuqlarini boshqaring.</p>
        </div>
        <button onClick={startAdd} className="flex items-center gap-2 bg-primary text-white px-5 py-3 rounded-xl font-bold shadow-lg shadow-primary/30 hover:-translate-y-0.5 transition-all">
          <Plus className="size-5" /> Yangi qo'shish
        </button>
      </div>

      {/* Add/Edit Form */}
      {editingId !== null && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-8">
          <h2 className="text-xl font-black mb-5">{editingId === -1 ? "Yangi Natija" : "Natijani tahrirlash"}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            {/* Avatar */}
            <div className="md:col-span-2 flex items-center gap-4">
              <div onClick={() => fileRef.current?.click()} className="size-20 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden cursor-pointer hover:border-primary transition-colors relative shrink-0">
                {formData.avatar ? <img src={formData.avatar} className="w-full h-full object-cover" alt="" /> : uploading ? <Loader2 className="animate-spin text-gray-400" /> : <Upload className="text-gray-400" />}
                <input type="file" ref={fileRef} accept="image/*" className="hidden" onChange={handleImageUpload} />
              </div>
              <p className="text-sm text-gray-500">O'quvchi rasmini yuklash (ixtiyoriy)</p>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Ism Familiya</label>
              <input className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-primary/20 outline-none" value={formData.name} onChange={e => setFormData((p: any) => ({ ...p, name: e.target.value }))} placeholder="Ali Valiyev" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Lavozim / Kurs</label>
              <input className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-primary/20 outline-none" value={formData.role} onChange={e => setFormData((p: any) => ({ ...p, role: e.target.value }))} placeholder="Full-Stack kurs bitiruvchisi" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Reyting (1-5)</label>
              <div className="flex gap-2">
                {[1,2,3,4,5].map(star => (
                  <button key={star} type="button" onClick={() => setFormData((p: any) => ({ ...p, rating: star }))} className={`size-10 rounded-xl flex items-center justify-center transition-colors ${formData.rating >= star ? 'bg-yellow-400 text-white' : 'bg-gray-100 text-gray-400'}`}>
                    <Star className="size-5" fill={formData.rating >= star ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-1">Fikr matni</label>
              <textarea className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-primary/20 outline-none h-28 resize-none" value={formData.text} onChange={e => setFormData((p: any) => ({ ...p, text: e.target.value }))} placeholder="Bu kursda ko'p narsalarni o'rgandim..." />
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setEditingId(null)} className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-colors"><X className="size-4" /> Bekor</button>
            <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2.5 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 transition-colors"><Save className="size-4" /> Saqlash</button>
          </div>
        </div>
      )}

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {testimonials.map(t => (
          <div key={t.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="size-12 rounded-full bg-primary/10 overflow-hidden flex items-center justify-center shrink-0">
                  {t.avatar ? <img src={t.avatar} alt={t.name} className="w-full h-full object-cover" /> : <span className="font-black text-primary text-lg">{t.name[0]}</span>}
                </div>
                <div>
                  <div className="font-black text-gray-900">{t.name}</div>
                  <div className="text-xs text-gray-500">{t.role}</div>
                </div>
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => startEdit(t)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit2 className="size-4" /></button>
                <button onClick={() => handleDelete(t.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="size-4" /></button>
              </div>
            </div>
            <div className="flex gap-0.5">
              {[1,2,3,4,5].map(s => <Star key={s} className={`size-4 ${s <= t.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />)}
            </div>
            <p className="text-gray-600 text-sm leading-relaxed line-clamp-4">"{t.text}"</p>
          </div>
        ))}
        {testimonials.length === 0 && !editingId && (
          <div className="col-span-3 p-8 text-center text-gray-400 bg-white rounded-2xl border border-gray-100">Hali natijalar yo'q. "Yangi qo'shish" orqali qo'shing.</div>
        )}
      </div>
    </div>
  );
}
