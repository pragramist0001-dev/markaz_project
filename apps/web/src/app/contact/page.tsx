"use client";

import React, { useState } from "react";
import { MapPin, Phone, Mail, Send, Clock, CheckCircle2 } from "lucide-react";
import { useSiteData } from "@/context/SiteContext";
import { API_BASE_URL } from "@/lib/api";

export default function ContactPage() {
  const { courses, getSetting } = useSiteData();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [course, setCourse] = useState("");
  const [format, setFormat] = useState<"Offline" | "Online">("Offline");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const address = getSetting("site_address");
  const sitePhone = getSetting("site_phone");
  const email = getSetting("site_email");
  const workHours = getSetting("site_work_hours");

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value;
    if (!input.startsWith("+998")) input = "+998 ";
    const digits = input.slice(4).replace(/\D/g, "").slice(0, 9);
    let formatted = "+998 ";
    if (digits.length > 0) formatted += digits.slice(0, 2);
    if (digits.length > 2) formatted += " " + digits.slice(2, 5);
    if (digits.length > 5) formatted += " " + digits.slice(5, 7);
    if (digits.length > 7) formatted += " " + digits.slice(7, 9);
    setPhone(formatted);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Iltimos, ismingizni kiriting");
      return;
    }
    if (phone.length < 17) {
      setError("Iltimos, telefon raqamingizni to'liq kiriting");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          course: `${course || "Umumiy konsultatsiya"} (${format})`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Yuborishda xatolik");

      setSuccess(true);
      setName("");
      setPhone("+998 ");
      setCourse("");
      setTimeout(() => setSuccess(false), 5000);
    } catch (err: any) {
      setError(err.message || "Xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 py-16 bg-secondary/15 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-primary/5 blur-[120px] rounded-bl-full -z-10" />
      <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-primary/5 blur-[120px] rounded-tr-full -z-10" />

      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        <div className="text-center mb-14 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full mb-3">
            Aloqa markazi
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">
            Biz bilan aloqa
          </h1>
          <p className="text-muted-foreground text-base md:text-lg">
            Savollaringiz bormi yoki kurslarga yozilmoqchimisiz? Bizga yozing, tez orada siz bilan bog&apos;lanamiz.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <div className="md:col-span-2 space-y-4">
            <div className="bg-card border border-border rounded-2xl p-6 flex items-start gap-4 shadow-sm">
              <div className="size-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <MapPin className="size-5" />
              </div>
              <div>
                <h3 className="font-bold text-base mb-1">Manzil</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{address}</p>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6 flex items-start gap-4 shadow-sm">
              <div className="size-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Phone className="size-5" />
              </div>
              <div>
                <h3 className="font-bold text-base mb-1">Telefon</h3>
                <a
                  href={`tel:${sitePhone.replace(/ /g, "")}`}
                  className="text-foreground hover:text-primary font-bold text-base transition-colors"
                >
                  {sitePhone}
                </a>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6 flex items-start gap-4 shadow-sm">
              <div className="size-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Mail className="size-5" />
              </div>
              <div>
                <h3 className="font-bold text-base mb-1">Email</h3>
                <a
                  href={`mailto:${email}`}
                  className="text-primary font-semibold text-sm hover:underline"
                >
                  {email}
                </a>
              </div>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6 flex items-start gap-4 shadow-sm">
              <div className="size-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Clock className="size-5" />
              </div>
              <div>
                <h3 className="font-bold text-base mb-1">Ish vaqti</h3>
                <p className="text-muted-foreground text-sm">{workHours}</p>
              </div>
            </div>
          </div>

          <div className="md:col-span-3 bg-card border border-border rounded-3xl p-8 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary to-emerald-400" />
            <h3 className="text-2xl font-black mb-2">Bepul konsultatsiya olish</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Raqamingizni qoldiring — operatorimiz 15 daqiqa ichida bog&apos;lanadi.
            </p>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Ismingiz
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-12 border border-input rounded-xl px-4 text-sm bg-background focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                    placeholder="Ali Valiyev"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Telefon
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={handlePhoneChange}
                    className="w-full h-12 border border-input rounded-xl px-4 text-sm bg-background focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                    placeholder="+998 __ ___ __ __"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Qaysi kurs qiziqtirmoqda?
                  </label>
                  <select
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    className="w-full h-12 border border-input rounded-xl px-4 text-sm bg-background focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 cursor-pointer"
                  >
                    <option value="">Yo&apos;nalishni tanlang...</option>
                    {courses.map((c, idx) => (
                      <option key={c.id || idx} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Ta&apos;lim formati
                  </label>
                  <div className="grid grid-cols-2 gap-2 h-12">
                    {(["Offline", "Online"] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setFormat(fmt)}
                        className={`rounded-xl text-sm font-bold border transition-colors ${
                          format === fmt
                            ? "bg-primary/10 border-primary text-primary"
                            : "bg-background border-input text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {error && (
                <p className="text-red-500 text-sm font-bold text-center">{error}</p>
              )}
              {success && (
                <p className="text-green-600 bg-green-50 border border-green-200 rounded-xl py-2.5 px-4 text-sm font-bold text-center">
                  So&apos;rovingiz muvaffaqiyatli yuborildi! Tez orada aloqaga chiqamiz.
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-2xl bg-primary text-white font-bold flex items-center justify-center gap-2 text-base shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all disabled:opacity-50"
              >
                {loading ? (
                  "Yuborilmoqda..."
                ) : (
                  <>
                    Yuborish <Send className="size-4" />
                  </>
                )}
              </button>

              <p className="text-center text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-primary" /> Ma&apos;lumotlaringiz maxfiy saqlanadi
              </p>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
