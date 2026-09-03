"use client";
import React, { useState, useEffect, useRef } from "react";
import { Save, Plus, Trash2, Edit2, X, Upload, Loader2, Image as ImageIcon, Type, BarChart2, Phone, Mail, MapPin } from "lucide-react";

const DEFAULT_SETTINGS = {
  // Hero
  hero_image_1: "/hero1.jpg", hero_image_2: "/hero2.jpg", hero_image_3: "/hero3.jpg",
  // Stats
  stat_1_value: "500+", stat_1_label: "Bitiruvchilar",
  stat_2_value: "4", stat_2_label: "Yo'nalish",
  stat_3_value: "5+", stat_3_label: "Yillik tajriba",
  stat_4_value: "24/7", stat_4_label: "Coworking",
  // Contact
  site_phone: "+998 93 117 58 47",
  site_email: "info@itcenter.uz",
  site_address: "Termiz shahri, Al Hakim At-Termiziy ko'chasi, 83-bino",
  site_map_src: "https://yandex.uz/map-widget/v1/?ll=67.280823,37.236518&z=18&pt=67.280823,37.236518,pm2rdm",
};

export default function AdminSettings() {
  const [settings, setSettings] = useState<Record<string, string>>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState<number | null>(null);
  const fileRefs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)];
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => { fetchSettings(); }, []);
  const fetchSettings = async () => {
    const res = await fetch(`${baseUrl}/api/settings`);
    if (res.ok) {
      const data = await res.json();
      setSettings(prev => ({ ...prev, ...data }));
    }
    setLoading(false);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    const token = localStorage.getItem("admin_token");
    await fetch(`${baseUrl}/api/settings/bulk`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify({ settings })
    });
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2000);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(index);
    const token = localStorage.getItem("admin_token");
    const fd = new FormData(); fd.append("file", file);
    const res = await fetch(`${baseUrl}/api/upload`, { method: "POST", headers: { "Authorization": `Bearer ${token}` }, body: fd });
    if (res.ok) {
      const d = await res.json();
      const key = `hero_image_${index + 1}`;
      setSettings(prev => ({ ...prev, [key]: `${baseUrl}${d.url}` }));
    } else alert("Yuklashda xatolik");
    setUploading(null);
  };

  const set = (key: string, value: string) => setSettings(prev => ({ ...prev, [key]: value }));

  if (loading) return <div className="text-gray-500 p-8">Yuklanmoqda...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Sozlamalar & Rasmlar</h1>
          <p className="text-gray-500 mt-1">Hero rasmlar, statistikalar va kontakt ma'lumotlarini o'zgartiring.</p>
        </div>
        <button onClick={handleSaveAll} disabled={saving} className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-green-500/30 hover:-translate-y-0.5 transition-all disabled:opacity-50">
          {saving ? <Loader2 className="size-5 animate-spin" /> : <Save className="size-5" />}
          {saved ? "✓ Saqlandi!" : "Hammasini saqlash"}
        </button>
      </div>

      {/* Hero Images */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        <h2 className="text-xl font-black text-gray-900 mb-5 flex items-center gap-2"><ImageIcon className="size-5 text-primary" /> Hero Slideshow Rasmlari</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <div key={i}>
              <label className="block text-sm font-bold text-gray-600 mb-2">{i}-rasm</label>
              <div onClick={() => fileRefs[i-1].current?.click()} className="relative group h-44 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 overflow-hidden cursor-pointer hover:border-primary transition-colors">
                <img src={settings[`hero_image_${i}`]} alt="" className="w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity flex-col gap-1 text-white">
                  {uploading === i-1 ? <Loader2 className="size-8 animate-spin" /> : <><Upload className="size-7" /><span className="text-xs font-bold">Almashtirish</span></>}
                </div>
                <input ref={fileRefs[i-1]} type="file" accept="image/*" className="hidden" onChange={e => handleImageUpload(e, i-1)} />
              </div>
              <input className="w-full mt-2 text-xs border border-gray-200 rounded-lg p-2 text-gray-600" value={settings[`hero_image_${i}`]} onChange={e => set(`hero_image_${i}`, e.target.value)} placeholder="URL yoki yuklab oling" />
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        <h2 className="text-xl font-black text-gray-900 mb-5 flex items-center gap-2"><BarChart2 className="size-5 text-primary" /> Statistikalar (Hero Section)</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="border border-gray-200 rounded-xl p-4">
              <label className="block text-xs font-bold text-gray-500 mb-2 uppercase">{i}-statistika</label>
              <input className="w-full border border-gray-100 bg-gray-50 rounded-lg p-2 text-xl font-black text-center mb-2 focus:ring-2 focus:ring-primary/20 outline-none" value={settings[`stat_${i}_value`]} onChange={e => set(`stat_${i}_value`, e.target.value)} placeholder="500+" />
              <input className="w-full border border-gray-100 bg-gray-50 rounded-lg p-2 text-sm text-center focus:ring-2 focus:ring-primary/20 outline-none" value={settings[`stat_${i}_label`]} onChange={e => set(`stat_${i}_label`, e.target.value)} placeholder="Bitiruvchilar" />
            </div>
          ))}
        </div>
      </div>

      {/* Contact Info */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-xl font-black text-gray-900 mb-5 flex items-center gap-2"><Phone className="size-5 text-primary" /> Kontakt Ma'lumotlari</h2>
        <div className="space-y-4">
          {[
            { key: "site_phone", label: "Telefon raqam", icon: Phone, placeholder: "+998 93 117 58 47" },
            { key: "site_email", label: "Email manzil", icon: Mail, placeholder: "info@itcenter.uz" },
            { key: "site_address", label: "Manzil", icon: MapPin, placeholder: "Termiz shahri..." },
            { key: "site_map_src", label: "Xarita URL (Yandex maps embed)", icon: MapPin, placeholder: "https://yandex.uz/map-widget/..." },
          ].map(({ key, label, icon: Icon, placeholder }) => (
            <div key={key} className="flex items-center gap-4">
              <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0"><Icon className="size-5 text-primary" /></div>
              <div className="flex-1">
                <label className="block text-sm font-bold text-gray-700 mb-1">{label}</label>
                <input className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-primary/20 outline-none text-sm" value={settings[key] || ""} onChange={e => set(key, e.target.value)} placeholder={placeholder} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
