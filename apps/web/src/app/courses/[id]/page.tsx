"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Users,
  Monitor,
  Layout,
  Server,
  Smartphone,
  Code,
  BookOpen,
  Globe,
  CheckCircle2,
  Trophy,
  Loader2,
  Phone,
} from "lucide-react";
import { useParams } from "next/navigation";
import { API_BASE_URL, resolveImageUrl } from "@/lib/api";
import { useSiteData } from "@/context/SiteContext";

const IconMap: Record<string, any> = {
  Monitor,
  Layout,
  Server,
  Smartphone,
  Code,
  BookOpen,
  Globe,
  Users,
};

export default function CourseDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const { getSetting } = useSiteData();
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const sitePhone = getSetting("site_phone");

  useEffect(() => {
    if (!id) return;
    fetch(`${API_BASE_URL}/api/courses/${id}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        setCourse(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="size-10 text-primary animate-spin" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h1 className="text-3xl font-bold">Kurs topilmadi</h1>
        <Link href="/courses" className="text-primary underline font-semibold">
          Kurslar ro&apos;yxatiga qaytish
        </Link>
      </div>
    );
  }

  let features: string[] = [];
  let requirements: string[] = [];
  try {
    features = JSON.parse(course.features);
  } catch {
    features = course.features ? [course.features] : [];
  }
  try {
    requirements = JSON.parse(course.requirements);
  } catch {
    requirements = course.requirements ? [course.requirements] : [];
  }

  if (!Array.isArray(features)) features = [];
  if (!Array.isArray(requirements)) requirements = [];

  const Icon = IconMap[course.iconName] || Monitor;
  const courseImg = resolveImageUrl(course.image);

  return (
    <main className="min-h-screen pt-12 pb-20 bg-background">
      <div className="container max-w-5xl mx-auto px-4">
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-8 transition-colors font-semibold group"
        >
          <ArrowLeft className="size-4 group-hover:-translate-x-1 transition-transform" />
          Barcha kurslarga qaytish
        </Link>

        {/* HERO SECTION */}
        <div className="relative rounded-3xl overflow-hidden border border-border shadow-2xl mb-12 bg-card">
          <div className="flex flex-col lg:flex-row">
            {courseImg && (
              <div className="w-full lg:w-2/5 h-64 lg:h-auto shrink-0 relative bg-secondary">
                <img
                  src={courseImg}
                  alt={course.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-card/30 via-transparent to-transparent" />
              </div>
            )}

            <div className="p-8 md:p-12 flex-1">
              <div className="flex flex-wrap items-center gap-2.5 mb-5">
                <span className="text-xs font-bold text-white bg-primary px-3 py-1 rounded-md">
                  {course.category}
                </span>
                <span className="text-xs font-bold text-primary bg-primary/10 border border-primary/20 px-3 py-1 rounded-md">
                  {course.format || "Offline / Online"}
                </span>
                {course.isNewCourse && (
                  <span className="text-xs font-bold text-white bg-red-600 px-3 py-1 rounded-md uppercase tracking-wider">
                    Yangi Kurs
                  </span>
                )}
                {course.isNewGroup && !course.isNewCourse && (
                  <span className="text-xs font-bold text-white bg-blue-600 px-3 py-1 rounded-md uppercase tracking-wider">
                    Yangi Guruh
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4 mb-4">
                <div
                  className="size-14 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: (course.color || "#76C043") + "18" }}
                >
                  <Icon className="size-7" style={{ color: course.color || "#76C043" }} />
                </div>
                <h1 className="text-3xl md:text-5xl font-black tracking-tight">
                  {course.name}
                </h1>
              </div>

              <p className="text-base md:text-lg text-muted-foreground mb-8 leading-relaxed max-w-2xl">
                {course.description}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
                <div className="bg-secondary/50 border border-border rounded-2xl p-4">
                  <div className="text-muted-foreground text-xs uppercase tracking-wider font-semibold mb-1 flex items-center gap-1.5">
                    <Clock className="size-3.5 text-primary" /> Davomiylik
                  </div>
                  <div className="font-black text-xl">{course.duration}</div>
                </div>
                <div className="bg-secondary/50 border border-border rounded-2xl p-4">
                  <div className="text-muted-foreground text-xs uppercase tracking-wider font-semibold mb-1 flex items-center gap-1.5">
                    <Users className="size-3.5 text-primary" /> O&apos;quvchilar
                  </div>
                  <div className="font-black text-xl">{course.students}</div>
                </div>
                <div className="border border-primary/25 bg-primary/5 rounded-2xl p-4 col-span-2 sm:col-span-1">
                  <div className="text-primary text-xs uppercase tracking-wider font-semibold mb-1">
                    Narx (oyiga)
                  </div>
                  <div className="font-black text-xl text-primary">
                    {course.price}{" "}
                    <span className="text-xs font-medium text-primary/70">so&apos;m</span>
                  </div>
                </div>
              </div>

              <Link
                href="/#contact-form"
                className="inline-flex items-center gap-2 bg-primary text-white font-bold px-8 py-4 rounded-2xl shadow-lg shadow-primary/25 hover:-translate-y-0.5 hover:shadow-xl transition-all"
              >
                Kursga yozilish →
              </Link>
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {course.fullDescription && (
              <div className="bg-card rounded-3xl p-8 border border-border shadow-sm">
                <h2 className="text-2xl font-black mb-5 flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <BookOpen className="size-5" />
                  </div>
                  Kurs haqida to&apos;liq ma&apos;lumot
                </h2>
                <div className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {course.fullDescription}
                </div>
              </div>
            )}

            {features.length > 0 && (
              <div className="bg-card rounded-3xl p-8 border border-border shadow-sm">
                <h2 className="text-2xl font-black mb-5 flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <Trophy className="size-5" />
                  </div>
                  Kursning afzalliklari
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {features.map((f: string, i: number) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/10"
                    >
                      <CheckCircle2 className="size-5 text-primary shrink-0 mt-0.5" />
                      <span className="font-semibold text-foreground">{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-8">
            {requirements.length > 0 && (
              <div className="bg-card rounded-3xl p-8 border border-border shadow-sm">
                <h2 className="text-xl font-black mb-5">Talablar</h2>
                <ul className="space-y-4">
                  {requirements.map((req: string, i: number) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className="size-6 rounded-full bg-secondary flex items-center justify-center text-muted-foreground font-bold text-xs shrink-0">
                        {i + 1}
                      </div>
                      <span className="text-muted-foreground text-sm leading-relaxed">{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="bg-gradient-to-br from-primary to-emerald-600 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_80%_20%,white,transparent)]" />
              <h2 className="text-2xl font-black mb-3 relative">Savollaringiz bormi?</h2>
              <p className="text-white/85 mb-6 relative text-sm">
                Biz bilan bog&apos;laning, mutaxassislarimiz sizga yordam beradi.
              </p>
              <a
                href={`tel:${sitePhone.replace(/ /g, "")}`}
                className="relative flex items-center justify-center gap-2 bg-white text-primary font-bold px-6 py-3.5 rounded-xl hover:shadow-lg transition-all w-full"
              >
                <Phone className="size-4" /> {sitePhone}
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
