"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Save,
  Upload,
  Loader2,
  Image as ImageIcon,
  BarChart2,
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Share2,
  Award,
  Layers,
  HelpCircle,
  Lock,
  Plus,
  Trash2,
  Bot,
  ListChecks,
} from "lucide-react";
import { adminFetch, resolveImageUrl, setAdminSession, uploadAdminImage } from "@/lib/api";
import {
  DEFAULT_DIRECTIONS,
  DEFAULT_FAQS,
  DEFAULT_PROCESS_STEPS,
  DEFAULT_SITE_SETTINGS,
  DirectionItem,
  FaqItem,
  ProcessStepItem,
  useSiteData,
} from "@/context/SiteContext";

interface ImageFieldConfig {
  key: string;
  label: string;
  hint?: string;
}

const HERO_IMAGE_FIELDS: ImageFieldConfig[] = [
  { key: "hero_image_1", label: "Hero 1-rasm (Asosiy)" },
  { key: "hero_image_2", label: "Hero 2-rasm" },
  { key: "hero_image_3", label: "Hero 3-rasm" },
];

const SECTION_IMAGE_FIELDS: ImageFieldConfig[] = [
  { key: "site_logo", label: "Markaz Logotipi", hint: "Header, Footer va Loaderda körinadi" },
  { key: "about_image_1", label: "Markaz Haqida: 1-rasm" },
  { key: "about_image_2", label: "Markaz Haqida: 2-rasm" },
  { key: "about_image_3", label: "Markaz Haqida: 3-rasm" },
  { key: "contact_image", label: "Ariza formasi yonidagi rasm" },
  { key: "certificate_image", label: "Sertifikat namunasi", hint: "Footer va Markaz haqida sahifasida" },
];

type TabKey = "images" | "contact" | "formats" | "process" | "faqs" | "security";

const TABS: { key: TabKey; label: string; icon: any }[] = [
  { key: "images", label: "Brend & Rasmlar", icon: ImageIcon },
  { key: "contact", label: "Statistika & Kontakt", icon: Phone },
  { key: "formats", label: "Offline / Online", icon: Layers },
  { key: "process", label: "Jarayon & Yönalişlar", icon: ListChecks },
  { key: "faqs", label: "Savol-Javob (FAQ)", icon: HelpCircle },
  { key: "security", label: "Telegram & Parol", icon: Lock },
];

export default function AdminSettings() {
  const { refreshSiteData } = useSiteData();
  const [activeTab, setActiveTab] = useState<TabKey>("images");
  const [settings, setSettings] = useState<Record<string, string>>({
    ...DEFAULT_SITE_SETTINGS,
    tg_chat_id: "",
    tg_bot_token: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [tgStatus, setTgStatus] = useState<{
    configured: boolean;
    source: string;
    chatId: string;
  } | null>(null);
  const [testingTg, setTestingTg] = useState(false);

  // Credentials form
  const [credForm, setCredForm] = useState({
    currentPassword: "",
    newUsername: "",
    newPassword: "",
  });
  const [savingCreds, setSavingCreds] = useState(false);

  const showStatus = useCallback((type: "success" | "error", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4500);
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await adminFetch("/api/settings/admin");
      if (res.ok) {
        const data = await res.json();
        const cleaned: Record<string, string> = {};
        for (const [k, v] of Object.entries(data || {})) {
          if (typeof v === "string" && v.trim() !== "") {
            cleaned[k] = v;
          }
        }
        setSettings((prev) => ({ ...prev, ...cleaned }));
      }
      const tgRes = await adminFetch("/api/settings/telegram-status");
      if (tgRes.ok) {
        setTgStatus(await tgRes.json());
      }
    } catch {
      showStatus("error", "Sozlamalarni yuklaşda xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  }, [showStatus]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchSettings());
  }, [fetchSettings]);

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const res = await adminFetch("/api/settings/bulk", {
        method: "POST",
        body: JSON.stringify({ settings }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Saqlaşda xatolik");
      }
      await refreshSiteData();
      const tgRes = await adminFetch("/api/settings/telegram-status");
      if (tgRes.ok) setTgStatus(await tgRes.json());
      showStatus("success", "Barça sozlamalar va bölimlar saqlandi!");
    } catch (err: any) {
      showStatus("error", err.message || "Saqlaşda xatolik yuz berdi");
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, key: string) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingKey(key);
    try {
      const uploadedPath = await uploadAdminImage(file);
      const saveRes = await adminFetch(`/api/settings/${key}`, {
        method: "PUT",
        body: JSON.stringify({ value: uploadedPath }),
      });
      if (!saveRes.ok) {
        throw new Error("Rasm yuklandi, lekin bazaga saqlaşda xatolik yuz berdi");
      }
      setSettings((prev) => ({ ...prev, [key]: uploadedPath }));
      setImgErrors((prev) => ({ ...prev, [key]: false }));
      await refreshSiteData();
      showStatus("success", "Rasm yuklandi va saytga saqlandi!");
    } catch (err: any) {
      showStatus("error", err.message || "Rasmni yuklaşda xatolik yuz berdi");
    } finally {
      setUploadingKey(null);
    }
  };

  const handleTestTelegram = async () => {
    setTestingTg(true);
    try {
      const res = await adminFetch("/api/settings/test-telegram", {
        method: "POST",
        body: JSON.stringify({
          botToken: settings.tg_bot_token || "",
          chatId: settings.tg_chat_id || "",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Telegramga xabar yuborib bölmadi");
      }
      const tgRes = await adminFetch("/api/settings/telegram-status");
      if (tgRes.ok) setTgStatus(await tgRes.json());
      showStatus("success", "Test xabari Telegram botga muvaffaqiyatli yuborildi!");
    } catch (err: any) {
      showStatus("error", err.message || "Telegram xatosi");
    } finally {
      setTestingTg(false);
    }
  };

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!credForm.currentPassword) {
      showStatus("error", "Joriy parolni kiriting");
      return;
    }
    setSavingCreds(true);
    try {
      const res = await adminFetch("/api/admin/credentials", {
        method: "PUT",
        body: JSON.stringify(credForm),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Parolni yangilaşda xatolik");
      }
      if (data.token) {
        setAdminSession(data.token);
      }
      setCredForm({ currentPassword: "", newUsername: "", newPassword: "" });
      showStatus("success", "Admin login/paroli muvaffaqiyatli yangilandi!");
    } catch (err: any) {
      showStatus("error", err.message);
    } finally {
      setSavingCreds(false);
    }
  };

  const set = (key: string, value: string) => {
    setImgErrors((prev) => ({ ...prev, [key]: false }));
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const resetToDefault = (key: string) => {
    setImgErrors((prev) => ({ ...prev, [key]: false }));
    setSettings((prev) => ({ ...prev, [key]: DEFAULT_SITE_SETTINGS[key] || "" }));
  };

  const parseJson = <T,>(key: string, fallback: T): T => {
    try {
      const raw = settings[key];
      if (!raw) return fallback;
      const p = JSON.parse(raw);
      return p ?? fallback;
    } catch {
      return fallback;
    }
  };

  const parseLines = (key: string): string => {
    const arr = parseJson<string[]>(key, []);
    return Array.isArray(arr) ? arr.join("\n") : "";
  };

  const setLines = (key: string, text: string) => {
    const arr = text.split("\n").map((s) => s.trim()).filter(Boolean);
    set(key, JSON.stringify(arr));
  };

  if (loading) {
    return (
      <div className="text-gray-500 p-8 flex items-center gap-2">
        <Loader2 className="size-5 animate-spin text-primary" /> Yuklanmoqda...
      </div>
    );
  }

  const faqs = parseJson<FaqItem[]>("site_faqs", DEFAULT_FAQS);
  const steps = parseJson<ProcessStepItem[]>("site_process_steps", DEFAULT_PROCESS_STEPS);
  const directions = parseJson<DirectionItem[]>("site_directions", DEFAULT_DIRECTIONS);

  const renderImageCard = ({ key, label, hint }: ImageFieldConfig) => {
    const rawVal = settings[key] || "";
    const resolvedSrc = resolveImageUrl(rawVal);
    const isUploading = uploadingKey === key;
    const hasError = imgErrors[key];

    return (
      <div key={key} className="bg-gray-50/70 rounded-2xl p-4 border border-gray-200/80">
        <div className="flex items-center justify-between mb-2">
          <div>
            <label className="block text-sm font-bold text-gray-800">{label}</label>
            {hint && <span className="text-xs text-gray-400">{hint}</span>}
          </div>
          {DEFAULT_SITE_SETTINGS[key] && rawVal !== DEFAULT_SITE_SETTINGS[key] && (
            <button
              type="button"
              onClick={() => resetToDefault(key)}
              className="text-xs text-gray-500 hover:text-primary flex items-center gap-1 font-medium"
            >
              <RotateCcw className="size-3" /> Qaytariş
            </button>
          )}
        </div>

        <div
          onClick={() => !isUploading && fileRefs.current[key]?.click()}
          className="relative group h-44 rounded-xl border-2 border-dashed border-gray-300 bg-white overflow-hidden cursor-pointer hover:border-primary transition-colors flex items-center justify-center"
        >
          {resolvedSrc && !hasError ? (
            <img
              src={resolvedSrc}
              alt={label}
              className={`w-full h-full ${
                key === "site_logo" || key === "certificate_image"
                  ? "object-contain p-2"
                  : "object-cover"
              }`}
              onError={() => setImgErrors((prev) => ({ ...prev, [key]: true }))}
            />
          ) : (
            <div className="text-center p-4 text-gray-400">
              <ImageIcon className="size-8 mx-auto mb-1 opacity-50" />
              <span className="text-xs font-medium block">
                {hasError ? "Rasm yuklanmadi — yangisini tanlang" : "Rasm tanlaş uçun bosing"}
              </span>
            </div>
          )}

          <div
            className={`absolute inset-0 bg-black/50 flex items-center justify-center transition-opacity flex-col gap-1.5 text-white ${
              isUploading ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
          >
            {isUploading ? (
              <>
                <Loader2 className="size-7 animate-spin" />
                <span className="text-xs font-bold">Yuklanmoqda...</span>
              </>
            ) : (
              <>
                <Upload className="size-7" />
                <span className="text-xs font-bold">Yangi rasm yuklaş</span>
              </>
            )}
          </div>
          <input
            ref={(el) => {
              fileRefs.current[key] = el;
            }}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleImageUpload(e, key)}
          />
        </div>

        <input
          className="w-full mt-2.5 text-xs border border-gray-200 bg-white rounded-lg p-2.5 text-gray-700 focus:ring-2 focus:ring-primary/20 outline-none"
          value={rawVal}
          onChange={(e) => set(key, e.target.value)}
          placeholder="Rasm URL yoki fayl yuklang"
        />
      </div>
    );
  };

  return (
    <div className="max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Sayt Sozlamalari</h1>
          <p className="text-gray-500 mt-1">
            Saytdagi barça rasmlar, kontaktlar, Offline/Online matnlar, FAQ va xavfsizlikni boşqaring.
          </p>
        </div>
        <button
          onClick={handleSaveAll}
          disabled={saving}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary/25 transition-all disabled:opacity-50 shrink-0"
        >
          {saving ? <Loader2 className="size-5 animate-spin" /> : <Save className="size-5" />}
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

      {/* Tabs */}
      <div className="flex md:flex-wrap gap-2 mb-6 bg-white p-2 rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? "bg-primary text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Icon className="size-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: IMAGES & BRAND */}
      {activeTab === "images" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-lg font-black text-gray-900 mb-4">Asosiy Brend Maʼlumotlari</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Markaz nomi (Loader & SEO)</label>
                <input
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                  value={settings.site_name || ""}
                  onChange={(e) => set("site_name", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Markaz şiori (Footer)</label>
                <input
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                  value={settings.site_slogan || ""}
                  onChange={(e) => set("site_slogan", e.target.value)}
                  placeholder="Kelajak kasblarini biz bilan örganing!"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Hero tepa yozuvi</label>
                <input
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                  value={settings.hero_top_label || ""}
                  onChange={(e) => set("hero_top_label", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-xl font-black text-gray-900 mb-1 flex items-center gap-2">
              <ImageIcon className="size-5 text-primary" /> Hero Slideshow Rasmlari
            </h2>
            <p className="text-xs text-gray-500 mb-5">
              Rasm tanlasangiz darhol serverga yuklanadi va saqlanadi.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {HERO_IMAGE_FIELDS.map(renderImageCard)}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-xl font-black text-gray-900 mb-1 flex items-center gap-2">
              <Award className="size-5 text-primary" /> Logo, Markaz & Sertifikat Rasmlari
            </h2>
            <p className="text-xs text-gray-500 mb-5">
              Logo, markaz suratlari, ariza formasi va sertifikat rasmlarini şu yerdan almaştiring.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {SECTION_IMAGE_FIELDS.map(renderImageCard)}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STATS & CONTACT */}
      {activeTab === "contact" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-xl font-black text-gray-900 mb-5 flex items-center gap-2">
              <BarChart2 className="size-5 text-primary" /> Statistikalar (Boş sahifa & Haqida)
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="border border-gray-200 rounded-xl p-4 bg-gray-50/50">
                  <label className="block text-xs font-bold text-gray-500 mb-2 uppercase">
                    {i}-statistika
                  </label>
                  <input
                    className="w-full border border-gray-200 bg-white rounded-lg p-2 text-xl font-black text-center mb-2 focus:ring-2 focus:ring-primary/20 outline-none"
                    value={settings[`stat_${i}_value`] || ""}
                    onChange={(e) => set(`stat_${i}_value`, e.target.value)}
                    placeholder="500+"
                  />
                  <input
                    className="w-full border border-gray-200 bg-white rounded-lg p-2 text-sm text-center focus:ring-2 focus:ring-primary/20 outline-none"
                    value={settings[`stat_${i}_label`] || ""}
                    onChange={(e) => set(`stat_${i}_label`, e.target.value)}
                    placeholder="Bitiruvçilar"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-xl font-black text-gray-900 mb-5 flex items-center gap-2">
                <Phone className="size-5 text-primary" /> Kontakt Maʼlumotlari
              </h2>
              <div className="space-y-4">
                {[
                  { key: "site_phone", label: "Telefon raqam", icon: Phone, placeholder: "+998 93 117 58 47" },
                  { key: "site_email", label: "Email manzil", icon: Mail, placeholder: "info@itcenter.uz" },
                  { key: "site_address", label: "Manzil", icon: MapPin, placeholder: "Termiz şahri..." },
                  { key: "site_work_hours", label: "Iş vaqti", icon: Clock, placeholder: "Duş - Şan: 09:00 - 21:00" },
                  { key: "site_map_src", label: "Xarita URL (Yandex maps embed)", icon: MapPin, placeholder: "https://yandex.uz/map-widget/..." },
                ].map(({ key, label, icon: Icon, placeholder }) => (
                  <div key={key} className="flex items-center gap-3">
                    <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Icon className="size-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs font-bold text-gray-700 mb-1">{label}</label>
                      <input
                        className="w-full border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                        value={settings[key] || ""}
                        onChange={(e) => set(key, e.target.value)}
                        placeholder={placeholder}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-xl font-black text-gray-900 mb-5 flex items-center gap-2">
                <Share2 className="size-5 text-primary" /> Ijtimoiy Tarmoqlar
              </h2>
              <div className="space-y-4">
                {[
                  { key: "admin_tg_username", label: "Suzuvçi Telegram tugmasi (Admin shaxsiy @username)", placeholder: "@it_park_surxondaryo" },
                  { key: "support_telegram", label: "Footer Bog'laniş Telegram (@username yoki URL)", placeholder: "@it_park_surxondaryo" },
                  { key: "social_telegram", label: "Telegram kanal / guruh URL", placeholder: "https://t.me/..." },
                  { key: "social_instagram", label: "Instagram sahifa URL", placeholder: "https://www.instagram.com/ict.uzbekistan/" },
                  { key: "social_youtube", label: "YouTube kanal URL", placeholder: "https://youtube.com/@ictuzbekistan?si=5i_D-AC_Ws99hlNo" },
                ].map(({ key, label, placeholder }) => (
                  <div key={key}>
                    <label className="block text-xs font-bold text-gray-700 mb-1">{label}</label>
                    <input
                      className="w-full border border-gray-200 rounded-xl p-2.5 focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                      value={settings[key] || ""}
                      onChange={(e) => set(key, e.target.value)}
                      placeholder={placeholder}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: OFFLINE & ONLINE FORMATS */}
      {activeTab === "formats" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-lg font-black text-gray-900 mb-4">Bölim sarlavhasi</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Sarlavha</label>
                <input
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                  value={settings.formats_title || ""}
                  onChange={(e) => set("formats_title", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Tavsif</label>
                <input
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                  value={settings.formats_desc || ""}
                  onChange={(e) => set("formats_desc", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Offline */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
              <h3 className="text-lg font-black text-gray-900">Offline Karta</h3>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Kiçik yorliq (Badge)</label>
                <input
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none"
                  value={settings.offline_badge || ""}
                  onChange={(e) => set("offline_badge", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Sarlavha</label>
                <input
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none"
                  value={settings.offline_title || ""}
                  onChange={(e) => set("offline_title", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Qisqa tavsif</label>
                <textarea
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none h-20 resize-none"
                  value={settings.offline_desc || ""}
                  onChange={(e) => set("offline_desc", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Afzalliklar (har biri yangi qatorda)</label>
                <textarea
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none h-28 resize-none"
                  value={parseLines("offline_bullets")}
                  onChange={(e) => setLines("offline_bullets", e.target.value)}
                />
              </div>
            </div>

            {/* Online */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
              <h3 className="text-lg font-black text-gray-900">Online Karta</h3>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Kiçik yorliq (Badge)</label>
                <input
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none"
                  value={settings.online_badge || ""}
                  onChange={(e) => set("online_badge", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Sarlavha</label>
                <input
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none"
                  value={settings.online_title || ""}
                  onChange={(e) => set("online_title", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Qisqa tavsif</label>
                <textarea
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none h-20 resize-none"
                  value={settings.online_desc || ""}
                  onChange={(e) => set("online_desc", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Afzalliklar (har biri yangi qatorda)</label>
                <textarea
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none h-28 resize-none"
                  value={parseLines("online_bullets")}
                  onChange={(e) => setLines("online_bullets", e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PROCESS & DIRECTIONS */}
      {activeTab === "process" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
            <h2 className="text-xl font-black text-gray-900">Taʼlim jarayoni (4 bosqiç)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Sarlavha</label>
                <input
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none"
                  value={settings.process_title || ""}
                  onChange={(e) => set("process_title", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Tavsif</label>
                <input
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none"
                  value={settings.process_desc || ""}
                  onChange={(e) => set("process_desc", e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {steps.map((st, idx) => (
                <div key={idx} className="border border-gray-200 rounded-xl p-4 bg-gray-50/60 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      className="w-16 border border-gray-200 bg-white rounded-lg p-1.5 text-xs font-black text-center"
                      value={st.num}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...st, num: e.target.value };
                        set("site_process_steps", JSON.stringify(next));
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = steps.filter((_, i) => i !== idx);
                        set("site_process_steps", JSON.stringify(next));
                      }}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <input
                    className="w-full border border-gray-200 bg-white rounded-lg p-2 text-sm font-bold"
                    value={st.title}
                    placeholder="Bosqiç nomi"
                    onChange={(e) => {
                      const next = [...steps];
                      next[idx] = { ...st, title: e.target.value };
                      set("site_process_steps", JSON.stringify(next));
                    }}
                  />
                  <textarea
                    className="w-full border border-gray-200 bg-white rounded-lg p-2 text-xs h-16 resize-none"
                    value={st.desc}
                    placeholder="Tavsif"
                    onChange={(e) => {
                      const next = [...steps];
                      next[idx] = { ...st, desc: e.target.value };
                      set("site_process_steps", JSON.stringify(next));
                    }}
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                set(
                  "site_process_steps",
                  JSON.stringify([
                    ...steps,
                    { num: `0${steps.length + 1}`, title: "Yangi bosqiç", desc: "" },
                  ])
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700"
            >
              <Plus className="size-4" /> Bosqiç qöşiş
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-gray-900">Marquee Yönalişlari</h2>
              <button
                type="button"
                onClick={() =>
                  set(
                    "site_directions",
                    JSON.stringify([...directions, { name: "Yangi yönaliş", tag: "Texnologiya" }])
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary/10 text-primary text-xs font-bold hover:bg-primary hover:text-white transition-colors"
              >
                <Plus className="size-4" /> Qöşiş
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {directions.map((dir, idx) => (
                <div key={idx} className="flex items-center gap-2 border border-gray-200 rounded-xl p-2.5 bg-gray-50/50">
                  <div className="flex-1 space-y-1.5">
                    <input
                      className="w-full border border-gray-200 bg-white rounded-lg px-2.5 py-1.5 text-xs font-bold"
                      value={dir.name}
                      onChange={(e) => {
                        const next = [...directions];
                        next[idx] = { ...dir, name: e.target.value };
                        set("site_directions", JSON.stringify(next));
                      }}
                    />
                    <input
                      className="w-full border border-gray-200 bg-white rounded-lg px-2.5 py-1 text-[11px] text-gray-500"
                      value={dir.tag}
                      onChange={(e) => {
                        const next = [...directions];
                        next[idx] = { ...dir, tag: e.target.value };
                        set("site_directions", JSON.stringify(next));
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = directions.filter((_, i) => i !== idx);
                      set("site_directions", JSON.stringify(next));
                    }}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: FAQs */}
      {activeTab === "faqs" && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-gray-900">Köp beriladigan savollar (FAQ)</h2>
              <p className="text-xs text-gray-500">Savol qöşing, tahrirlang va &quot;Hammasini saqlaş&quot; tugmasini bosing.</p>
            </div>
            <button
              type="button"
              onClick={() =>
                set("site_faqs", JSON.stringify([...faqs, { q: "Yangi savol?", a: "Javob matni..." }]))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 self-start"
            >
              <Plus className="size-4" /> Yangi savol qöşiş
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Bölim sarlavhasi</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none"
                value={settings.faq_title || ""}
                onChange={(e) => set("faq_title", e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">Bölim tavsifi</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none"
                value={settings.faq_desc || ""}
                onChange={(e) => set("faq_desc", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-4">
            {faqs.map((item, idx) => (
              <div key={idx} className="border border-gray-200 rounded-2xl p-4 bg-gray-50/50 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-primary">#{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => set("site_faqs", JSON.stringify(faqs.filter((_, i) => i !== idx)))}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Trash2 className="size-3.5" /> Öçiriş
                  </button>
                </div>
                <input
                  className="w-full border border-gray-200 bg-white rounded-xl p-2.5 text-sm font-bold"
                  value={item.q}
                  placeholder="Savol"
                  onChange={(e) => {
                    const next = [...faqs];
                    next[idx] = { ...item, q: e.target.value };
                    set("site_faqs", JSON.stringify(next));
                  }}
                />
                <textarea
                  className="w-full border border-gray-200 bg-white rounded-xl p-2.5 text-sm h-20 resize-none"
                  value={item.a}
                  placeholder="Javob"
                  onChange={(e) => {
                    const next = [...faqs];
                    next[idx] = { ...item, a: e.target.value };
                    set("site_faqs", JSON.stringify(next));
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: TELEGRAM & ADMIN PASSWORD */}
      {activeTab === "security" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
            <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
              <Bot className="size-5 text-primary" /> Telegram Xabarnoma Sozlamalari
            </h2>
            <p className="text-xs text-gray-500">
              Saytdan kelgan yangi arizalar qaysi Telegram bot va çatga yuborilişini şu yerdan boşqaring.
            </p>
            {tgStatus && (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs font-bold border ${
                  tgStatus.configured
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : "bg-amber-50 border-amber-200 text-amber-800"
                }`}
              >
                {tgStatus.configured
                  ? `Telegram ulangan (${
                      tgStatus.source === "env" ? "server .env orqali" : "admin bazasi orqali"
                    }${tgStatus.chatId ? ` • Chat ID: ${tgStatus.chatId}` : ""})`
                  : "Telegram hali sozlanmagan — Bot Token va Chat ID kiriting (yoki server .env ga yozing)."}
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Telegram Chat ID</label>
              <input
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                value={settings.tg_chat_id || ""}
                onChange={(e) => set("tg_chat_id", e.target.value)}
                placeholder="Masalan: 6687531628"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Telegram Bot Token</label>
              <input
                type="password"
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                value={settings.tg_bot_token || ""}
                onChange={(e) => set("tg_bot_token", e.target.value)}
                placeholder="BotFather dan olingan token"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handleTestTelegram}
                disabled={testingTg}
                className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition-colors disabled:opacity-50"
              >
                {testingTg ? <Loader2 className="size-4 animate-spin" /> : <Bot className="size-4" />}
                Saqlaş va Test xabar yuboriş
              </button>
              <p className="text-[11px] text-gray-400">
                Yoki &quot;Hammasini saqlaş&quot; ni bosing.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSaveCredentials}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4"
          >
            <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
              <Lock className="size-5 text-primary" /> Admin Login va Parolini Özgartiriş
            </h2>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Joriy parol *</label>
              <input
                type="password"
                required
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                value={credForm.currentPassword}
                onChange={(e) => setCredForm((p) => ({ ...p, currentPassword: e.target.value }))}
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Yangi login (ixtiyoriy)</label>
              <input
                type="text"
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                value={credForm.newUsername}
                onChange={(e) => setCredForm((p) => ({ ...p, newUsername: e.target.value }))}
                placeholder="admin"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Yangi parol (kamida 6 belgi)</label>
              <input
                type="password"
                className="w-full border border-gray-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                value={credForm.newPassword}
                onChange={(e) => setCredForm((p) => ({ ...p, newPassword: e.target.value }))}
                placeholder="Yangi parol"
              />
            </div>
            <button
              type="submit"
              disabled={savingCreds}
              className="inline-flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-colors disabled:opacity-50"
            >
              {savingCreds ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Parolni yangilaş
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
