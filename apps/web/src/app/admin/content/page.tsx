"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Save, Loader2, Search, CheckCircle2, AlertCircle } from "lucide-react";
import { API_BASE_URL, adminFetch } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

const READABLE_NAMES: Record<string, string> = {
  nav_home: "Menyu: Boş sahifa",
  nav_courses: "Menyu: Kurslar",
  nav_mentors: "Menyu: Mentorlar",
  nav_about: "Menyu: Markaz haqida",
  nav_contact: "Menyu: Aloqa",
  cta_enroll: "Tugma: Kursga yoziliş",
  lang_uz: "Til: Özbekça",
  lang_ru: "Til: Rusça",
  lang_en: "Til: Inglizça",
  hero_badge: "Boş Sarlavha: Kiçik belgi (Badge)",
  hero_title_1: "Boş Sarlavha: 1-qator",
  hero_title_2: "Boş Sarlavha: 2-qator (Asosiy söz)",
  hero_title_3: "Boş Sarlavha: 3-qator",
  hero_desc: "Boş Sarlavha: Qisqa tavsif",
  hero_btn_courses: "Boş Sarlavha: Kurslarni köriş tugmasi",
  stat_graduates: "Statistika: Bitiruvçilar",
  stat_directions: "Statistika: Yönalişlar",
  stat_experience: "Statistika: Yil tajriba",
  stat_coworking: "Statistika: Coworking",
  feat_1: "Afzallik 1 (Masalan: Intensiv taʼlim)",
  feat_2: "Afzallik 2 (Masalan: Sertifikat)",
  feat_3: "Afzallik 3 (Masalan: Kiçik guruhlar)",
  feat_4: "Afzallik 4 (Masalan: Kafolatlangan natija)",
  about_badge: "Markaz Haqida: Kiçik belgi",
  about_title: "Markaz Haqida: Asosiy sarlavha",
  about_desc: "Markaz Haqida: Töliq tavsif",
  about_li_1: "Markaz Haqida: 1-foyda",
  about_li_2: "Markaz Haqida: 2-foyda",
  about_li_3: "Markaz Haqida: 3-foyda",
  about_li_4: "Markaz Haqida: 4-foyda",
  about_more: "Markaz Haqida: Batafsil tugmasi",
  about_success: "Markaz Haqida: Muvaffaqiyatli bitiruvçilar yozuvi",
  course_badge: "Kurslar qismi: Kiçik belgi",
  course_title_1: "Kurslar qismi: 1-sarlavha",
  course_desc_1: "Kurslar qismi: 1-tavsif",
  course_badge_2: "Kurslar qismi: 2-kiçik belgi",
  course_title_2: "Kurslar qismi: Asosiy sarlavha",
  course_more: "Kurslar qismi: Barçasini köriş tugmasi",
  course_month: "Kurslar qismi: Oy yozuvi",
  course_price: "Kurslar qismi: Söm/oy yozuvi",
  course_desc_short: "Kurslar qismi: Qisqa tavsif (zaxira)",
  mentor_badge: "Mentorlar: Kiçik belgi",
  mentor_title: "Mentorlar: Asosiy sarlavha",
  mentor_desc: "Mentorlar: Qisqa tavsif",
  mentor_exp: "Mentorlar: Tajriba yozuvi",
  mentor_students: "Mentorlar: Öquvçi yozuvi",
  mentor_profile: "Mentorlar: Profilni köriş tugmasi",
  mentor_all: "Mentorlar: Barça mentorlar tugmasi",
  testi_badge: "Odzivlar: Kiçik belgi",
  testi_title: "Odzivlar: Asosiy sarlavha",
  testi_desc: "Odzivlar: Qisqa tavsif",
  map_badge: "Xarita: Kiçik belgi",
  map_title: "Xarita: Asosiy sarlavha",
  map_desc: "Xarita: Qisqa tavsif",
  contact_badge: "Aloqa: Kiçik belgi",
  contact_title: "Aloqa: Asosiy sarlavha",
  contact_desc: "Aloqa: Qisqa tavsif",
  contact_box_title: "Aloqa: Quti sarlavhasi",
  contact_box_desc: "Aloqa: Quti tavsifi",
  contact_social: "Aloqa: Ijtimoiy tarmoqlar yozuvi",
  form_title: "Forma: Asosiy sarlavha",
  form_name: "Forma: Ismingiz",
  form_phone: "Forma: Telefon raqam",
  form_direction: "Forma: Yönaliş",
  form_select: "Forma: Tanlang (Select)",
  form_submit: "Forma: Jönatiş tugmasi",
  form_secure: "Forma: Xavfsizlik yozuvi (Maxfiy)",
  footer_desc: "Footer: Qisqa tavsif",
  footer_col_1: "Footer: 1-ustun nomi",
  footer_col_2: "Footer: 2-ustun nomi",
  footer_col_3: "Footer: 3-ustun nomi",
  footer_rights: "Footer: Barça huquqlar himoyalangan",
  footer_privacy: "Footer: Maxfiylik siyosati",
  footer_terms: "Footer: Foydalaniş şartlari",
};

const CONTENT_CATEGORIES = [
  { id: "all", label: "Barçasi" },
  { id: "nav", label: "Menyu & Tugma", prefixes: ["nav_", "cta_", "lang_"] },
  { id: "hero", label: "Hero & Statistika", prefixes: ["hero_", "stat_", "feat_"] },
  { id: "about", label: "Markaz haqida", prefixes: ["about_"] },
  { id: "course", label: "Kurslar", prefixes: ["course_"] },
  { id: "mentor", label: "Mentorlar", prefixes: ["mentor_", "testi_"] },
  { id: "contact", label: "Aloqa & Forma", prefixes: ["map_", "contact_", "form_"] },
  { id: "footer", label: "Footer", prefixes: ["footer_"] },
];

export default function AdminContent() {
  const { refreshContent } = useLanguage();
  const [content, setContent] = useState<Record<string, Record<string, string>>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [savingAll, setSavingAll] = useState(false);
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [search, setSearch] = useState("");
  const [activeCat, setActiveCat] = useState("all");

  const showStatus = useCallback((type: "success" | "error", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4000);
  }, []);

  const fetchContent = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/content`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setContent(data);
      }
    } catch {
      showStatus("error", "Matnlarni yuklaşda xatolik");
    } finally {
      setLoading(false);
    }
  }, [showStatus]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchContent());
  }, [fetchContent]);

  const handleChange = (key: string, lang: string, val: string) => {
    setContent((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [lang]: val,
      },
    }));
  };

  const handleSave = async (key: string) => {
    setSaving(key);
    try {
      const res = await adminFetch(`/api/content/${key}`, {
        method: "PUT",
        body: JSON.stringify(content[key]),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Saqlaşda xatolik");
      }
      await refreshContent();
      setSavedKey(key);
      setTimeout(() => setSavedKey(null), 2000);
    } catch (error: any) {
      showStatus("error", error.message || "Xatolik yuz berdi");
    } finally {
      setSaving(null);
    }
  };

  const handleSaveAll = async () => {
    setSavingAll(true);
    try {
      const res = await adminFetch("/api/content/bulk", {
        method: "POST",
        body: JSON.stringify({ items: content }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Saqlaşda xatolik");
      }
      await refreshContent();
      showStatus("success", "Barça matnlar muvaffaqiyatli saqlandi!");
    } catch (err: any) {
      showStatus("error", err.message || "Saqlaşda xatolik yuz berdi");
    } finally {
      setSavingAll(false);
    }
  };

  const catObj = CONTENT_CATEGORIES.find((c) => c.id === activeCat);
  const filteredKeys = Object.keys(content).filter((key) => {
    const matchCat =
      activeCat === "all" ||
      (catObj?.prefixes && catObj.prefixes.some((p) => key.startsWith(p)));
    const readable = (READABLE_NAMES[key] || key).toLowerCase();
    const raw = key.toLowerCase();
    const s = search.toLowerCase();
    return matchCat && (readable.includes(s) || raw.includes(s));
  });

  if (loading) {
    return (
      <div className="text-gray-500 p-8 flex items-center gap-2">
        <Loader2 className="animate-spin size-5 text-primary" /> Yuklanmoqda...
      </div>
    );
  }

  return (
    <div className="max-w-6xl">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Matnlar (3 tilda)</h1>
          <p className="text-gray-500 mt-1">
            Saytdagi barça matnlarni bölimlar böyiça tahrirlang.
          </p>
        </div>
        <button
          onClick={handleSaveAll}
          disabled={savingAll}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-3 rounded-xl font-bold shadow-lg shadow-primary/25 transition-all disabled:opacity-50 shrink-0"
        >
          {savingAll ? <Loader2 className="size-5 animate-spin" /> : <Save className="size-5" />}
          Hammasini saqlaş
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

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2 mb-5">
        {CONTENT_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setActiveCat(c.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeCat === c.id
                ? "bg-primary text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center">
          <Search className="size-5 text-gray-400 mr-2" />
          <input
            type="text"
            placeholder="Qidiriş (masalan: Sarlavha, Footer, Tugma...)"
            className="bg-transparent border-none focus:outline-none w-full text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="divide-y divide-gray-100">
          {filteredKeys.map((key) => (
            <div key={key} className="p-6">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h3 className="font-bold text-lg text-gray-900">
                    {READABLE_NAMES[key] || key}
                  </h3>
                  <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider bg-gray-100 px-2 py-0.5 rounded-md inline-block border border-gray-200">
                    Kalit: {key}
                  </p>
                </div>
                <button
                  onClick={() => handleSave(key)}
                  disabled={saving === key}
                  className={`flex items-center gap-2 text-white px-4 py-2 rounded-lg font-bold transition-colors disabled:opacity-50 shrink-0 ${
                    savedKey === key ? "bg-emerald-600" : "bg-green-500 hover:bg-green-600"
                  }`}
                >
                  {saving === key ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : savedKey === key ? (
                    <CheckCircle2 className="size-4" />
                  ) : (
                    <Save className="size-4" />
                  )}
                  {savedKey === key ? "Saqlandi!" : "Saqlaş"}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Özbekça
                  </label>
                  <textarea
                    value={content[key].uz || ""}
                    onChange={(e) => handleChange(key, "uz", e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-3 h-24 focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Русский</label>
                  <textarea
                    value={content[key].ru || ""}
                    onChange={(e) => handleChange(key, "ru", e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-3 h-24 focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">English</label>
                  <textarea
                    value={content[key].en || ""}
                    onChange={(e) => handleChange(key, "en", e.target.value)}
                    className="w-full border border-gray-200 rounded-lg p-3 h-24 focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                  />
                </div>
              </div>
            </div>
          ))}
          {filteredKeys.length === 0 && (
            <div className="p-8 text-center text-gray-500">Heç narsa topilmadi.</div>
          )}
        </div>
      </div>
    </div>
  );
}
