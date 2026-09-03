"use client";

import React, { useState, useEffect } from "react";
import { Save, Loader2, Search } from "lucide-react";

const READABLE_NAMES: Record<string, string> = {
  nav_home: "Menyu: Bosh sahifa",
  nav_courses: "Menyu: Kurslar",
  nav_mentors: "Menyu: Mentorlar",
  nav_about: "Menyu: Markaz haqida",
  nav_contact: "Menyu: Aloqa",
  cta_enroll: "Tugma: Kursga yozilish",
  lang_uz: "Til: O'zbekcha",
  lang_ru: "Til: Ruscha",
  lang_en: "Til: Inglizcha",
  hero_badge: "Bosh Sarlavha: Kichik belgi (Badge)",
  hero_title_1: "Bosh Sarlavha: 1-qator",
  hero_title_2: "Bosh Sarlavha: 2-qator (Asosiy so'z)",
  hero_title_3: "Bosh Sarlavha: 3-qator",
  hero_desc: "Bosh Sarlavha: Qisqa tavsif",
  hero_btn_courses: "Bosh Sarlavha: Kurslarni ko'rish tugmasi",
  stat_graduates: "Statistika: Bitiruvchilar",
  stat_directions: "Statistika: Yo'nalishlar",
  stat_experience: "Statistika: Yil tajriba",
  stat_coworking: "Statistika: Coworking",
  feat_1: "Afzallik 1 (Masalan: Intensiv ta'lim)",
  feat_2: "Afzallik 2 (Masalan: Sertifikat)",
  feat_3: "Afzallik 3 (Masalan: Kichik guruhlar)",
  feat_4: "Afzallik 4 (Masalan: Kafolatlangan natija)",
  about_badge: "Markaz Haqida: Kichik belgi",
  about_title: "Markaz Haqida: Asosiy sarlavha",
  about_desc: "Markaz Haqida: To'liq tavsif",
  about_li_1: "Markaz Haqida: 1-foyda",
  about_li_2: "Markaz Haqida: 2-foyda",
  about_li_3: "Markaz Haqida: 3-foyda",
  about_li_4: "Markaz Haqida: 4-foyda",
  about_more: "Markaz Haqida: Batafsil tugmasi",
  about_success: "Markaz Haqida: Muvaffaqiyatli bitiruvchilar yozuvi",
  course_badge: "Kurslar qismi: Kichik belgi",
  course_title_1: "Kurslar qismi: 1-sarlavha",
  course_desc_1: "Kurslar qismi: 1-tavsif",
  course_badge_2: "Kurslar qismi: 2-kichik belgi",
  course_title_2: "Kurslar qismi: Asosiy sarlavha",
  course_more: "Kurslar qismi: Barchasini ko'rish tugmasi",
  course_month: "Kurslar qismi: Oy yozuvi",
  course_price: "Kurslar qismi: So'm/oy yozuvi",
  course_desc_short: "Kurslar qismi: Qisqa tavsif (zaxira)",
  mentor_badge: "Mentorlar: Kichik belgi",
  mentor_title: "Mentorlar: Asosiy sarlavha",
  mentor_desc: "Mentorlar: Qisqa tavsif",
  mentor_exp: "Mentorlar: Tajriba yozuvi",
  mentor_students: "Mentorlar: O'quvchi yozuvi",
  mentor_profile: "Mentorlar: Profilni ko'rish tugmasi",
  mentor_all: "Mentorlar: Barcha mentorlar tugmasi",
  testi_badge: "Odzivlar: Kichik belgi",
  testi_title: "Odzivlar: Asosiy sarlavha",
  testi_desc: "Odzivlar: Qisqa tavsif",
  map_badge: "Xarita: Kichik belgi",
  map_title: "Xarita: Asosiy sarlavha",
  map_desc: "Xarita: Qisqa tavsif",
  contact_badge: "Aloqa: Kichik belgi",
  contact_title: "Aloqa: Asosiy sarlavha",
  contact_desc: "Aloqa: Qisqa tavsif",
  contact_box_title: "Aloqa: Quti sarlavhasi",
  contact_box_desc: "Aloqa: Quti tavsifi",
  contact_social: "Aloqa: Ijtimoiy tarmoqlar yozuvi",
  form_title: "Forma: Asosiy sarlavha",
  form_name: "Forma: Ismingiz",
  form_phone: "Forma: Telefon raqam",
  form_direction: "Forma: Yo'nalish",
  form_select: "Forma: Tanlang (Select)",
  form_submit: "Forma: Jo'natish tugmasi",
  form_secure: "Forma: Xavfsizlik yozuvi (Maxfiy)",
  footer_desc: "Footer: Qisqa tavsif",
  footer_col_1: "Footer: 1-ustun nomi",
  footer_col_2: "Footer: 2-ustun nomi",
  footer_col_3: "Footer: 3-ustun nomi",
  footer_rights: "Footer: Barcha huquqlar himoyalangan",
  footer_privacy: "Footer: Maxfiylik siyosati",
  footer_terms: "Footer: Foydalanish shartlari"
};

export default function AdminContent() {
  const [content, setContent] = useState<Record<string, Record<string, string>>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const res = await fetch(`${baseUrl}/api/content`);
      if (res.ok) {
        const data = await res.json();
        setContent(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key: string, lang: string, val: string) => {
    setContent(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [lang]: val
      }
    }));
  };

  const handleSave = async (key: string) => {
    setSaving(key);
    const token = localStorage.getItem('admin_token');
    
    try {
      await fetch(`${baseUrl}/api/content/${key}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(content[key])
      });
    } catch (error) {
      alert("Xatolik yuz berdi");
    } finally {
      setSaving(null);
    }
  };

  const filteredKeys = Object.keys(content).filter(key => {
    const readable = (READABLE_NAMES[key] || key).toLowerCase();
    const raw = key.toLowerCase();
    const s = search.toLowerCase();
    return readable.includes(s) || raw.includes(s);
  });

  if (loading) {
    return <div className="text-gray-500 p-8 flex items-center gap-2"><Loader2 className="animate-spin size-5" /> Yuklanmoqda...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Matnlar (Content)</h1>
          <p className="text-gray-500 mt-1">Saytdagi barcha matnlarni shu yerdan o'zgartirishingiz mumkin.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center">
          <Search className="size-5 text-gray-400 mr-2" />
          <input 
            type="text" 
            placeholder="Qidirish (masalan: Sarlavha, Footer, Tugma...)" 
            className="bg-transparent border-none focus:outline-none w-full"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        
        <div className="divide-y divide-gray-100">
          {filteredKeys.map(key => (
            <div key={key} className="p-6">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-bold text-lg text-gray-900">{READABLE_NAMES[key] || key}</h3>
                  <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider bg-gray-100 px-2 py-0.5 rounded-md inline-block border border-gray-200">
                    Sistemadagi nomi: {key}
                  </p>
                </div>
                <button 
                  onClick={() => handleSave(key)}
                  disabled={saving === key}
                  className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-bold transition-colors disabled:opacity-50 shrink-0"
                >
                  {saving === key ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                  Saqlash
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">O'zbekcha</label>
                  <textarea 
                    value={content[key].uz || ""} 
                    onChange={(e) => handleChange(key, 'uz', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-3 h-24 focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Русский</label>
                  <textarea 
                    value={content[key].ru || ""} 
                    onChange={(e) => handleChange(key, 'ru', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-3 h-24 focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">English</label>
                  <textarea 
                    value={content[key].en || ""} 
                    onChange={(e) => handleChange(key, 'en', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-3 h-24 focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
              </div>
            </div>
          ))}
          {filteredKeys.length === 0 && (
            <div className="p-8 text-center text-gray-500">Hech narsa topilmadi.</div>
          )}
        </div>
      </div>
    </div>
  );
}
