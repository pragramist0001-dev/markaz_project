"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, Users, Monitor, Layout, Server, Smartphone, Code, BookOpen, Globe, CheckCircle2, Trophy, Loader2, Phone } from "lucide-react";
import { useParams } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";

const IconMap: Record<string, any> = { Monitor, Layout, Server, Smartphone, Code, BookOpen, Globe, Users };

export default function CourseDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const { t } = useLanguage();
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const [sitePhone, setSitePhone] = useState("+998 90 123 45 67");

  useEffect(() => {
    if (!id) return;
    fetch(`${baseUrl}/api/courses/${id}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        setCourse(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    fetch(`${baseUrl}/api/settings`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data && data.phone) setSitePhone(data.phone);
      })
      .catch(() => {});
  }, [id, baseUrl]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="size-10 text-primary animate-spin" />
    </div>
  );

  if (!course) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold">Kurs topilmadi</h1>
      <Link href="/courses" className="text-primary underline">Kurslar ro'yxatiga qaytish</Link>
    </div>
  );

  let features = [];
  let requirements = [];
  try { features = JSON.parse(course.features); } catch { features = course.features ? [course.features] : []; }
  try { requirements = JSON.parse(course.requirements); } catch { requirements = course.requirements ? [course.requirements] : []; }
  
  if (!Array.isArray(features)) features = [];
  if (!Array.isArray(requirements)) requirements = [];

  const Icon = IconMap[course.iconName] || Monitor;

  return (
    <main className="min-h-screen pt-24 pb-20 bg-background relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-400/5 rounded-full blur-[100px] -z-10 pointer-events-none" />

      <div className="container max-w-5xl mx-auto px-4">
        <Link href="/courses" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-8 transition-colors font-medium group">
          <ArrowLeft className="size-4 group-hover:-translate-x-1 transition-transform" />
          Barcha kurslarga qaytish
        </Link>

        {/* HERO SECTION */}
        <div className="relative rounded-3xl overflow-hidden border border-primary/20 shadow-2xl mb-12 bg-gradient-to-br from-background via-background to-primary/5">
          <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] -z-10" style={{ backgroundImage: 'radial-gradient(circle at 100% 100%, rgba(var(--primary), 0.1) 0, transparent 50%)' }} />
          
          <div className="flex flex-col lg:flex-row">
            {course.image && (
              <div className="w-full lg:w-2/5 h-64 lg:h-auto shrink-0 relative">
                <img src={course.image} alt={course.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-background via-background/20 to-transparent" />
              </div>
            )}
            
            <div className={`p-8 md:p-12 flex-1 ${!course.image ? 'lg:pl-12' : ''}`}>
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <span className="text-sm font-bold text-white bg-primary px-3 py-1 rounded-full shadow-sm">{course.category}</span>
                {course.isNewCourse && <span className="text-sm font-bold text-white bg-red-500 px-3 py-1 rounded-full shadow-sm uppercase tracking-wider">Yangi Kurs</span>}
                {course.isNewGroup && !course.isNewCourse && <span className="text-sm font-bold text-white bg-blue-500 px-3 py-1 rounded-full shadow-sm uppercase tracking-wider">Yangi Guruh</span>}
              </div>

              <div className="flex items-center gap-4 mb-4">
                <div className="size-14 rounded-2xl flex items-center justify-center shadow-inner" style={{ backgroundColor: course.color + "18" }}>
                  <Icon className="size-7" style={{ color: course.color }} />
                </div>
                <h1 className="text-4xl md:text-5xl font-black tracking-tight">{course.name}</h1>
              </div>

              <p className="text-lg text-muted-foreground mb-8 leading-relaxed max-w-2xl">
                {course.description}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
                <div className="bg-background/80 backdrop-blur-sm border border-border/50 rounded-2xl p-4 shadow-sm">
                  <div className="text-muted-foreground text-xs uppercase tracking-wider font-semibold mb-1 flex items-center gap-1.5"><Clock className="size-3.5" /> Davomiylik</div>
                  <div className="font-black text-xl">{course.duration}</div>
                </div>
                <div className="bg-background/80 backdrop-blur-sm border border-border/50 rounded-2xl p-4 shadow-sm">
                  <div className="text-muted-foreground text-xs uppercase tracking-wider font-semibold mb-1 flex items-center gap-1.5"><Users className="size-3.5" /> O'quvchilar</div>
                  <div className="font-black text-xl">{course.students}</div>
                </div>
                <div className="bg-background/80 backdrop-blur-sm border border-border/50 rounded-2xl p-4 shadow-sm col-span-2 sm:col-span-1 border-primary/20 bg-primary/5">
                  <div className="text-primary text-xs uppercase tracking-wider font-semibold mb-1">Narx (oyiga)</div>
                  <div className="font-black text-xl text-primary">{course.price} <span className="text-xs font-medium text-primary/70">so'm</span></div>
                </div>
              </div>

              <Link href="/#contact-form" className="inline-flex items-center gap-2 bg-primary text-white font-bold px-8 py-4 rounded-xl shadow-lg shadow-primary/30 hover:-translate-y-0.5 hover:shadow-xl transition-all">
                Kursga yozilish →
              </Link>
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Full Desc */}
            {course.fullDescription && (
              <div className="bg-background rounded-3xl p-8 border border-border shadow-sm">
                <h2 className="text-2xl font-black mb-5 flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0"><BookOpen className="size-5" /></div>
                  Kurs haqida to'liq ma'lumot
                </h2>
                <div className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {course.fullDescription}
                </div>
              </div>
            )}

            {/* Features */}
            {features.length > 0 && (
              <div className="bg-background rounded-3xl p-8 border border-border shadow-sm">
                <h2 className="text-2xl font-black mb-5 flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0"><Trophy className="size-5" /></div>
                  Kursning afzalliklari
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {features.map((f: string, i: number) => (
                    <div key={i} className="flex items-start gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/10">
                      <CheckCircle2 className="size-5 text-primary shrink-0 mt-0.5" />
                      <span className="font-semibold text-foreground">{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-8">
            {/* Requirements */}
            {requirements.length > 0 && (
              <div className="bg-background rounded-3xl p-8 border border-border shadow-sm">
                <h2 className="text-xl font-black mb-5">Talablar</h2>
                <ul className="space-y-4">
                  {requirements.map((req: string, i: number) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className="size-6 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold text-xs shrink-0">{i + 1}</div>
                      <span className="text-muted-foreground text-sm leading-relaxed">{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Contact Card */}
            <div className="bg-gradient-to-br from-primary to-emerald-500 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_80%_20%,white,transparent)]" />
              <h2 className="text-2xl font-black mb-3 relative">Savollaringiz bormi?</h2>
              <p className="text-white/80 mb-6 relative text-sm">Biz bilan bog'laning, mutaxassislarimiz sizga yordam beradi.</p>
              <a href={`tel:${sitePhone}`} className="relative flex items-center justify-center gap-2 bg-white text-primary font-bold px-6 py-3 rounded-xl hover:shadow-lg transition-all w-full">
                <Phone className="size-4" /> Telefon qilish
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
