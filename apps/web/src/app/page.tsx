"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Monitor,
  Layout,
  Server,
  Smartphone,
  Check,
  Send,
  MapPin,
  Phone,
  Clock,
  Mail,
  ChevronRight,
  ChevronDown,
  BookOpen,
  Users,
  Code,
  Globe,
  Laptop,
  Building2,
  CheckCircle2,
  Eye,
  Snowflake,
  Sparkles,
} from "lucide-react";
import { TestimonialCarousel } from "@/components/TestimonialCarousel";
import { DirectionsMarquee } from "@/components/DirectionsMarquee";
import { useLanguage } from "@/context/LanguageContext";
import {
  DEFAULT_FAQS,
  DEFAULT_PROCESS_STEPS,
  FaqItem,
  ProcessStepItem,
  useSiteData,
} from "@/context/SiteContext";
import { API_BASE_URL, resolveImageUrl } from "@/lib/api";

function matchesFormat(courseFormat: string | undefined, selectedFormat: string): boolean {
  if (selectedFormat === "Hammasi") return true;
  const f = (courseFormat || "Offline / Online").toLowerCase();
  return f.includes(selectedFormat.toLowerCase());
}

export default function Home() {
  const { t } = useLanguage();
  const {
    courses: dynamicCourses,
    mentors: dynamicMentors,
    testimonials,
    blogPosts,
    getSetting,
    getSettingImage,
    getSettingJson,
    refreshSiteData,
  } = useSiteData();

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  const [currentImage, setCurrentImage] = useState(0);
  const [selectedFormat, setSelectedFormat] = useState<"Hammasi" | "Offline" | "Online">("Hammasi");
  const [selectedCategory, setSelectedCategory] = useState("Barçasi");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Lead Form states
  const [phone, setPhone] = useState("+998 ");
  const [formName, setFormName] = useState("");
  const [formCourse, setFormCourse] = useState("");
  const [formFormat, setFormFormat] = useState<"Offline" | "Online">("Offline");
  const [formLoading, setFormLoading] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState("");

  const heroImages = useMemo(
    () => [
      getSettingImage("hero_image_1", "/hero1.jpg"),
      getSettingImage("hero_image_2", "/hero2.jpg"),
      getSettingImage("hero_image_3", "/hero3.jpg"),
    ],
    [getSettingImage]
  );

  useEffect(() => {
    const timer = setInterval(
      () => setCurrentImage((p) => (p + 1) % heroImages.length),
      5000
    );
    return () => clearInterval(timer);
  }, [heroImages.length]);

  const handleSelectFormatAndScroll = (format: "Offline" | "Online") => {
    setSelectedFormat(format);
    setSelectedCategory("Barçasi");
    const el = document.getElementById("courses-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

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

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!formName.trim()) {
      setFormError("Iltimos, ismingizni kiriting");
      return;
    }
    if (phone.length < 17) {
      setFormError("Iltimos, telefon raqamini töliq kiriting");
      return;
    }

    setFormLoading(true);
    try {
      const courseLabel = `${formCourse || "Umumiy konsultatsiya"} (${formFormat})`;
      const res = await fetch(`${API_BASE_URL}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formName,
          phone,
          course: courseLabel,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Xatolik yuz berdi");

      setFormSuccess(true);
      setFormName("");
      setPhone("+998 ");
      setFormCourse("");
      setTimeout(() => setFormSuccess(false), 5000);
    } catch (err: any) {
      setFormError(err.message || "Yuborişda xatolik yuz berdi");
    } finally {
      setFormLoading(false);
    }
  };

  const stats = [
    { value: getSetting("stat_1_value"), label: getSetting("stat_1_label") || t("stat_graduates") },
    { value: getSetting("stat_2_value"), label: getSetting("stat_2_label") || t("stat_directions") },
    { value: getSetting("stat_3_value"), label: getSetting("stat_3_label") || t("stat_experience") },
    { value: getSetting("stat_4_value"), label: getSetting("stat_4_label") || t("stat_coworking") },
  ];

  const fallbackCourses = [
    { id: "f1", name: "Full-Stack Dasturlaş", category: "Dasturlaş", format: "Offline / Online", duration: `8 ${t("course_month")}`, price: "1 200 000", iconName: "Monitor", color: "#009B96", students: "180+", description: "Frontend va Backend texnologiyalarini noldan amaliy loyihalargaça örganing." },
    { id: "f2", name: "Frontend React/Next.js", category: "Dasturlaş", format: "Offline / Online", duration: `6 ${t("course_month")}`, price: "900 000", iconName: "Layout", color: "#0F52BA", students: "140+", description: "Zamonaviy veb-interfeyslar va SPA ilovalar yaratiş." },
    { id: "f3", name: "Backend Node.js", category: "Dasturlaş", format: "Offline / Online", duration: `6 ${t("course_month")}`, price: "900 000", iconName: "Server", color: "#082567", students: "120+", description: "Server arxitekturasi, REST API va maʼlumotlar bazalari bilan işlaş." },
    { id: "f4", name: "Mobile Flutter", category: "Mobil", format: "Offline / Online", duration: `7 ${t("course_month")}`, price: "1 000 000", iconName: "Smartphone", color: "#00B8AD", students: "90+", description: "iOS va Android uçun bitta kod bazasida mobil ilovalar." },
  ];
  const courses = dynamicCourses.length > 0 ? dynamicCourses : fallbackCourses;

  const categories = useMemo(() => {
    const cats = Array.from(new Set(courses.map((c) => c.category).filter(Boolean)));
    return ["Barçasi", ...cats];
  }, [courses]);

  const filteredCourses = useMemo(() => {
    return courses
      .filter((c) => matchesFormat(c.format, selectedFormat))
      .filter((c) => selectedCategory === "Barçasi" || c.category === selectedCategory)
      .slice(0, 8);
  }, [courses, selectedFormat, selectedCategory]);

  const fallbackMentors = [
    { id: 1, name: "Alişer", role: "Mobile Developer", tag: "Flutter & Dart", experience: "3+ yil", students: "120+", image: null, colorGradient: "from-[#009B96] to-[#0F52BA]" },
    { id: 2, name: "Azizbek", role: "Full-Stack & DevOps", tag: "Front-end · Back-end", experience: "5+ yil", students: "200+", image: null, colorGradient: "from-[#0F52BA] to-[#082567]" },
    { id: 3, name: "Sardor", role: "Data Scientist", tag: "Python & AI", experience: "4+ yil", students: "90+", image: null, colorGradient: "from-[#00B8AD] to-[#0F52BA]" },
    { id: 4, name: "Diyorbek", role: "UI/UX Designer", tag: "Figma & Design", experience: "4+ yil", students: "80+", image: null, colorGradient: "from-[#082567] to-[#009B96]" },
  ];
  const mentors = dynamicMentors.length > 0 ? dynamicMentors : fallbackMentors;

  const sitePhone = getSetting("site_phone");
  const siteEmail = getSetting("site_email");
  const siteAddress = getSetting("site_address");
  const siteWorkHours = getSetting("site_work_hours");
  const siteMapSrc = getSetting("site_map_src");

  const aboutImg1 = getSettingImage("about_image_1", "/hero1.jpg");
  const aboutImg2 = getSettingImage("about_image_2", "/hero2.jpg");
  const aboutImg3 = getSettingImage("about_image_3", "/hero3.jpg");
  const contactImg = getSettingImage("contact_image", "/hero1.jpg");

  const heroTopLabel = getSetting("hero_top_label");
  const offlineBullets = getSettingJson<string[]>("offline_bullets", []);
  const onlineBullets = getSettingJson<string[]>("online_bullets", []);
  const processSteps = getSettingJson<ProcessStepItem[]>("site_process_steps", DEFAULT_PROCESS_STEPS);
  const faqItems = getSettingJson<FaqItem[]>("site_faqs", DEFAULT_FAQS);

  const renderCourseIcon = (icon: any, color: string) => {
    const IconMap: Record<string, any> = {
      Monitor,
      Layout,
      Server,
      Smartphone,
      BookOpen,
      Code,
      Users,
      Globe,
    };
    const IconComponent = (typeof icon === "string" ? IconMap[icon] : icon) || Monitor;
    return <IconComponent className="size-5" style={{ color }} />;
  };

  return (
    <main className="flex-1 overflow-x-hidden">
      {/* ─── 1. EDITORIAL HERO ─── */}
      <section className="bg-secondary/30 backdrop-blur-[2px] border-b border-border/70 py-12 lg:py-20 relative">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2.5 mb-5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-sky-500/15 via-primary/15 to-amber-400/20 border border-primary/25 text-xs font-extrabold text-primary">
                  <Snowflake className="size-3.5 text-sky-500 dark:text-sky-300" />
                  Yangi yil • Qişki mavsum
                  <Sparkles className="size-3.5 text-amber-500 dark:text-amber-300" />
                </span>
                <div className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground tracking-wide uppercase">
                  <span className="size-2 rounded-full bg-primary" />
                  {heroTopLabel}
                </div>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-black tracking-tight leading-[1.08] text-foreground mb-5">
                {t("hero_title_1")}{" "}
                <span className="text-primary">{t("hero_title_2")}</span>{" "}
                {t("hero_title_3")}
              </h1>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl mb-8">
                {t("hero_desc")}
              </p>

              <div className="flex flex-wrap gap-3 mb-12">
                <Link
                  href="#contact-form"
                  className="h-12 px-7 bg-primary text-primary-foreground font-bold rounded-xl inline-flex items-center gap-2 hover:bg-primary/90 transition-colors text-sm sm:text-base shadow-lg shadow-primary/20"
                >
                  {t("cta_enroll")} <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="#courses-section"
                  className="h-12 px-7 bg-card border border-border text-foreground font-bold rounded-xl inline-flex items-center gap-2 hover:border-foreground/40 transition-colors text-sm sm:text-base"
                >
                  {t("hero_btn_courses")}
                </Link>
              </div>

              {/* Clean Stats Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 border-t border-border">
                {stats.map((s, i) => (
                  <div key={i}>
                    <div className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                      {s.value}
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground font-medium mt-0.5">
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Clean Photo Slider */}
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-border bg-card aspect-[16/10] sm:aspect-[4/3] max-h-[460px] w-full shadow-sm">
                {heroImages.map((src, i) => (
                  <img
                    key={`${src}-${i}`}
                    src={src}
                    alt={`IT Center ${i + 1}`}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                      i === currentImage ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))}
                <div className="absolute bottom-4 right-4 flex gap-1.5 bg-black/45 backdrop-blur-sm px-2.5 py-1.5 rounded-full">
                  {heroImages.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentImage(i)}
                      aria-label={`Slide ${i + 1}`}
                      className={`h-1.5 rounded-full transition-all ${
                        i === currentImage ? "w-6 bg-white" : "w-1.5 bg-white/55"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 2. OFFLINE & ONLINE FORMATS ─── */}
      <section className="py-16 lg:py-20 bg-background/55 border-b border-border/60">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
                {getSetting("formats_title")}
              </h2>
              <p className="text-muted-foreground mt-2 text-base max-w-2xl">
                {getSetting("formats_desc")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Offline Card */}
            <div className="bg-card border border-border rounded-2xl p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div className="size-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <Building2 className="size-5" />
                  </div>
                  <span className="text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
                    {getSetting("offline_badge")}
                  </span>
                </div>
                <h3 className="text-2xl font-black text-foreground mb-2">
                  {getSetting("offline_title")}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                  {getSetting("offline_desc")}
                </p>
                <ul className="space-y-2.5 text-sm text-foreground/90 mb-8">
                  {offlineBullets.map((b, idx) => (
                    <li key={idx} className="flex items-center gap-2.5">
                      <Check className="size-4 text-primary shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => handleSelectFormatAndScroll("Offline")}
                className="w-full sm:w-auto self-start px-6 py-3 rounded-xl bg-secondary hover:bg-primary hover:text-white text-foreground font-bold text-sm inline-flex items-center gap-2 transition-colors"
              >
                Offline kurslarni köriş <ArrowRight className="size-4" />
              </button>
            </div>

            {/* Online Card */}
            <div className="bg-[#081A45] dark:bg-[#0D1528] text-white border border-primary/20 rounded-2xl p-7 sm:p-9 flex flex-col justify-between shadow-lg">
              <div>
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div className="size-11 rounded-xl bg-primary/20 text-primary flex items-center justify-center">
                    <Laptop className="size-5" />
                  </div>
                  <span className="text-xs font-bold text-emerald-300 bg-white/10 px-3 py-1 rounded-full">
                    {getSetting("online_badge")}
                  </span>
                </div>
                <h3 className="text-2xl font-black text-white mb-2">
                  {getSetting("online_title")}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-6">
                  {getSetting("online_desc")}
                </p>
                <ul className="space-y-2.5 text-sm text-slate-200 mb-8">
                  {onlineBullets.map((b, idx) => (
                    <li key={idx} className="flex items-center gap-2.5">
                      <Check className="size-4 text-primary shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => handleSelectFormatAndScroll("Online")}
                className="w-full sm:w-auto self-start px-6 py-3 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-sm inline-flex items-center gap-2 transition-colors"
              >
                Online kurslarni köriş <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 3. COURSES CATALOG (FORMAT + CATEGORY FILTERS) ─── */}
      <section id="courses-section" className="py-16 lg:py-24 bg-background/50">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-black tracking-tight">
                {t("course_title_2")}
              </h2>
              <p className="text-muted-foreground mt-2 text-base">
                Yönaliş va taʼlim formatini tanlang
              </p>
            </div>

            {/* Format Segmented Control */}
            <div className="inline-flex items-center bg-secondary p-1 rounded-xl border border-border self-start lg:self-auto">
              {(["Hammasi", "Offline", "Online"] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setSelectedFormat(fmt)}
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                    selectedFormat === fmt
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    selectedCategory === cat
                      ? "bg-primary text-white"
                      : "bg-secondary/70 text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline shrink-0"
            >
              {t("course_more")} <ArrowRight className="size-4" />
            </Link>
          </div>

          {filteredCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredCourses.map((course, i) => {
                const courseImg = resolveImageUrl(course.image);
                const descText = course.description?.trim() || t("course_desc_short");
                return (
                  <Link
                    href={`/courses/${course.id || "f" + (i + 1)}`}
                    key={course.id || i}
                    className="group bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 hover:shadow-md transition-all flex flex-col relative"
                  >
                    {courseImg ? (
                      <div className="h-40 w-full overflow-hidden bg-secondary relative">
                        <img
                          src={courseImg}
                          alt={course.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        {(course.isNewCourse || course.isNewGroup) && (
                          <span
                            className={`absolute top-3 right-3 text-[10px] font-bold px-2.5 py-1 rounded-md text-white uppercase ${
                              course.isNewCourse ? "bg-red-600" : "bg-blue-600"
                            }`}
                          >
                            {course.isNewCourse ? "Yangi kurs" : "Yangi guruh"}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div
                        className="h-1.5 w-full"
                        style={{ backgroundColor: course.color || "#009B96" }}
                      />
                    )}

                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-2 mb-3.5">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="size-9 rounded-lg flex items-center justify-center shrink-0"
                            style={{ backgroundColor: (course.color || "#009B96") + "18" }}
                          >
                            {renderCourseIcon(course.icon || course.iconName, course.color || "#009B96")}
                          </div>
                          <span className="text-xs font-medium text-muted-foreground">
                            {course.category}
                          </span>
                        </div>

                        {!courseImg && (course.isNewCourse || course.isNewGroup) && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded text-white uppercase ${
                              course.isNewCourse ? "bg-red-600" : "bg-blue-600"
                            }`}
                          >
                            {course.isNewCourse ? "Yangi" : "Qabul"}
                          </span>
                        )}
                      </div>

                      <h3 className="font-bold text-lg mb-1.5 group-hover:text-primary transition-colors leading-snug">
                        {course.name}
                      </h3>
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-2 flex-1">
                        {descText}
                      </p>

                      {/* Format & Duration */}
                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-4 pt-3 border-t border-border/60">
                        <span className="font-semibold text-foreground/80">
                          {course.format || "Offline / Online"}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="size-3.5" /> {course.duration}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="font-black text-foreground text-base">
                          {course.price}{" "}
                          <span className="text-xs font-normal text-muted-foreground">
                            {t("course_price")}
                          </span>
                        </div>
                        <ChevronRight className="size-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="border border-border rounded-2xl p-10 text-center bg-secondary/20">
              <p className="font-bold text-foreground mb-2">
                Bu filtr böyiça kurs topilmadi
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedFormat("Hammasi");
                  setSelectedCategory("Barçasi");
                }}
                className="text-sm font-bold text-primary hover:underline"
              >
                Barça kurslarni körsatiş
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ─── 4. WHY US (ASYMMETRIC EDITORIAL LAYOUT) ─── */}
      <section className="py-16 lg:py-20 bg-secondary/35 border-y border-border/70">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            <div className="lg:col-span-5">
              <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-4">
                {getSetting("process_title")}
              </h2>
              <p className="text-muted-foreground text-base leading-relaxed mb-6">
                {getSetting("process_desc")}
              </p>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 font-bold text-sm text-primary hover:underline"
              >
                Markazimiz haqida batafsil <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {processSteps.map((item, idx) => (
                <div
                  key={item.num || idx}
                  className="bg-card border border-border rounded-2xl p-6"
                >
                  <span className="text-xs font-black text-primary tracking-wider">
                    {item.num}
                  </span>
                  <h3 className="text-lg font-bold text-foreground mt-2 mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── 5. DIRECTIONS MARQUEE ─── */}
      <section className="py-12 bg-background/60 border-b border-border/60">
        <div className="container mx-auto px-4 lg:px-8 mb-4">
          <h3 className="text-center text-sm font-bold uppercase tracking-wider text-muted-foreground">
            {t("course_title_1")}
          </h3>
        </div>
        <DirectionsMarquee />
      </section>

      {/* ─── 6. ABOUT CENTER & GALLERY ─── */}
      <section className="py-16 lg:py-24 bg-background/50">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-black mb-4 leading-tight tracking-tight">
                {t("about_title")}
              </h2>
              <p className="text-muted-foreground text-base leading-relaxed mb-7">
                {t("about_desc")}
              </p>
              <ul className="space-y-3 mb-8">
                {[t("about_li_1"), t("about_li_2"), t("about_li_3"), t("about_li_4")].map(
                  (item, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-3 text-foreground font-medium text-sm sm:text-base"
                    >
                      <CheckCircle2 className="size-5 text-primary shrink-0" />
                      <span>{item}</span>
                    </li>
                  )
                )}
              </ul>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 bg-secondary hover:bg-primary hover:text-white text-foreground font-bold px-6 py-3 rounded-xl transition-colors text-sm"
              >
                {t("about_more")} <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <img
                src={aboutImg1}
                alt="IT Center muhiti"
                loading="lazy"
                decoding="async"
                className="rounded-2xl w-full h-40 sm:h-56 object-cover border border-border"
              />
              <img
                src={aboutImg2}
                alt="IT Center dars jarayoni"
                loading="lazy"
                decoding="async"
                className="rounded-2xl w-full h-40 sm:h-56 object-cover sm:mt-6 border border-border"
              />
              <img
                src={aboutImg3}
                alt="IT Center coworking"
                loading="lazy"
                decoding="async"
                className="rounded-2xl w-full h-36 sm:h-44 object-cover sm:-mt-2 border border-border"
              />
              <div className="rounded-2xl bg-secondary border border-border p-4 sm:p-6 flex flex-col justify-center sm:mt-4">
                <div className="text-2xl sm:text-4xl font-black text-primary mb-1">
                  {getSetting("stat_1_value")}
                </div>
                <div className="text-foreground font-semibold text-xs sm:text-sm">
                  {t("about_success")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 7. MENTORS ─── */}
      <section className="py-16 lg:py-24 bg-secondary/35 border-y border-border/70" id="mentors">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-2">
                {t("mentor_title")}
              </h2>
              <p className="text-muted-foreground text-base max-w-xl">
                {t("mentor_desc")}
              </p>
            </div>
            <Link
              href="/mentors"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline shrink-0"
            >
              {t("mentor_all")} <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {mentors.slice(0, 4).map((m, i) => {
              const mentorImg = resolveImageUrl(m.image);
              return (
                <Link
                  href={`/mentors/${m.id}`}
                  key={m.id || i}
                  className="group bg-card rounded-2xl overflow-hidden border border-border hover:border-primary/40 hover:shadow-md transition-all"
                >
                  <div className="h-64 bg-secondary overflow-hidden relative">
                    {mentorImg ? (
                      <img
                        src={mentorImg}
                        alt={m.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div
                        className={`w-full h-full bg-gradient-to-br ${
                          m.colorGradient || "from-[#009B96] to-[#0F52BA]"
                        } flex items-center justify-center`}
                      >
                        <span className="text-white font-black text-5xl">
                          {m.name?.[0] || "M"}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="text-xs font-semibold text-primary mb-1">{m.tag}</div>
                    <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                      {m.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">{m.role}</p>

                    <div className="flex items-center justify-between pt-3 border-t border-border/60 text-xs text-muted-foreground">
                      <span>
                        {t("mentor_exp")}: <strong className="text-foreground">{m.experience}</strong>
                      </span>
                      <span>
                        {t("mentor_students")}: <strong className="text-foreground">{m.students}</strong>
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── 8. TESTIMONIALS ─── */}
      <section className="py-16 lg:py-24 bg-[#081A45]/95 dark:bg-[#0B1222]/90 backdrop-blur-sm text-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-2xl mb-8">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-3 tracking-tight">
              {t("testi_title")}
            </h2>
            <p className="text-slate-400 text-base">{t("testi_desc")}</p>
          </div>
          <TestimonialCarousel testimonials={testimonials} />
        </div>
      </section>

      {/* ─── 8.5. BLOG & EVENTS PREVIEW ─── */}
      {blogPosts.length > 0 && (
        <section className="py-16 lg:py-20 bg-secondary/25 border-b border-border/60">
          <div className="container mx-auto px-4 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-2">
                  Markaz blogi va tadbirlar
                </h2>
                <p className="text-muted-foreground text-base max-w-xl">
                  Markazimizdagi tadbirlar, master-klasslar va IT sohasi haqida maqolalar
                </p>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline shrink-0"
              >
                Barça maqolalar <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {blogPosts.slice(0, 3).map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug || post.id}`}
                  className="group bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 hover:shadow-md transition-all flex flex-col"
                >
                  <div className="h-48 bg-secondary overflow-hidden relative">
                    {post.image && (
                      <img
                        src={resolveImageUrl(post.image)}
                        alt={post.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                    <span className="absolute top-3 left-3 text-[11px] font-bold bg-background/95 text-foreground px-2.5 py-1 rounded-md shadow-sm">
                      {post.category}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                      <span>
                        {post.eventDate ||
                          new Date(post.createdAt).toLocaleDateString("uz-UZ")}{" "}
                        • {post.readTime}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="size-3.5" /> {post.views || 0}
                      </span>
                    </div>
                    <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors leading-snug mb-2 line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 flex-1">
                      {post.excerpt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── 9. FAQ ACCORDION ─── */}
      <section className="py-16 lg:py-20 bg-background/55">
        <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
          <div className="mb-10">
            <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-2">
              {getSetting("faq_title")}
            </h2>
            <p className="text-muted-foreground text-base">
              {getSetting("faq_desc")}
            </p>
          </div>

          <div className="divide-y divide-border border-y border-border">
            {faqItems.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 text-left flex items-center justify-between gap-4 font-bold text-base text-foreground hover:text-primary transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`size-5 shrink-0 text-muted-foreground transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-primary" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 text-sm text-muted-foreground leading-relaxed pr-8">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── 10. MAP ─── */}
      <section className="py-16 bg-secondary/35 border-t border-border/70">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="mb-8">
            <h2 className="text-3xl md:text-4xl font-black mb-2 tracking-tight">
              {t("map_title")}
            </h2>
            <p className="text-muted-foreground text-base">{t("map_desc")}</p>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 items-stretch">
            <div className="lg:w-1/3 bg-card border border-border rounded-2xl p-7 flex flex-col justify-center space-y-6">
              <div className="flex items-start gap-3.5">
                <MapPin className="size-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase">Manzil</div>
                  <p className="font-bold text-foreground text-sm mt-0.5 leading-snug">{siteAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="size-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase">Telefon</div>
                  <a
                    href={`tel:${sitePhone.replace(/ /g, "")}`}
                    className="font-black text-lg text-foreground hover:text-primary transition-colors block mt-0.5"
                  >
                    {sitePhone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="size-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase">Email</div>
                  <a
                    href={`mailto:${siteEmail}`}
                    className="font-bold text-sm text-foreground hover:text-primary transition-colors block mt-0.5"
                  >
                    {siteEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="size-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase">Iş vaqti</div>
                  <p className="font-bold text-sm text-foreground mt-0.5">{siteWorkHours}</p>
                </div>
              </div>
            </div>

            <div className="lg:w-2/3 rounded-2xl overflow-hidden border border-border min-h-[280px] sm:min-h-[380px] bg-card">
              <iframe
                src={siteMapSrc}
                width="100%"
                height="100%"
                className="w-full h-[280px] sm:h-[380px] lg:h-full border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─── 11. CONTACT / REGISTRATION FORM ─── */}
      <section id="contact-form" className="py-16 lg:py-24 bg-background/55 border-t border-border/70">
        <div className="container mx-auto px-4 lg:px-8 max-w-5xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 bg-card rounded-2xl overflow-hidden border border-border shadow-lg">
            {/* Left Image */}
            <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-[480px]">
              <img
                src={contactImg}
                alt="IT Center"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover absolute inset-0"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />
              <div className="absolute bottom-6 inset-x-6 text-white">
                <h3 className="text-xl font-black mb-1">{t("contact_title")}</h3>
                <p className="text-xs text-slate-200 leading-relaxed">{t("contact_desc")}</p>
              </div>
            </div>

            {/* Right form */}
            <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
              <h3 className="text-2xl font-black mb-1">{t("form_title")}</h3>
              <p className="text-muted-foreground text-sm mb-6">
                Maʼlumotlaringizni qoldiring, mutaxassisimiz siz bilan boğlanadi.
              </p>

              <form className="space-y-4" onSubmit={handleFormSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase">
                      {t("form_name")}
                    </label>
                    <input
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full h-11 border border-input rounded-xl px-4 text-sm bg-background focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                      placeholder="Ali Valiyev"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase">
                      {t("form_phone")}
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={handlePhoneChange}
                      className="w-full h-11 border border-input rounded-xl px-4 text-sm bg-background focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                      placeholder="+998 __ ___ __ __"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase">
                      {t("form_direction")}
                    </label>
                    <select
                      value={formCourse}
                      onChange={(e) => setFormCourse(e.target.value)}
                      className="w-full h-11 border border-input rounded-xl px-4 text-sm bg-background focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                    >
                      <option value="">{t("form_select")}</option>
                      {courses.map((c, idx) => (
                        <option key={c.id || idx} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-muted-foreground uppercase">
                      Taʼlim formati
                    </label>
                    <div className="grid grid-cols-2 gap-2 h-11">
                      {(["Offline", "Online"] as const).map((fmt) => (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setFormFormat(fmt)}
                          className={`rounded-xl text-sm font-bold border transition-colors ${
                            formFormat === fmt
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

                {formError && (
                  <p className="text-red-500 text-sm font-bold">{formError}</p>
                )}
                {formSuccess && (
                  <p className="text-green-700 bg-green-50 border border-green-200 rounded-xl py-2.5 px-4 text-sm font-bold">
                    Sörovingiz yuborildi! Tez orada aloqaga çiqamiz.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full h-12 rounded-xl bg-primary text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {formLoading ? (
                    "Yuborilmoqda..."
                  ) : (
                    <>
                      {t("form_submit")} <Send className="size-4" />
                    </>
                  )}
                </button>

                <p className="text-center text-xs text-muted-foreground">
                  {t("form_secure")}
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
