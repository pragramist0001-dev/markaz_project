"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight, Code2, Server, Monitor, Layout, Users, CheckCircle2,
  Send, MapPin, Phone, Award, Clock, Mail, Smartphone, ChevronRight,
  BookOpen, Zap, Shield, TrendingUp, Star, Play
} from "lucide-react";
import { TestimonialCarousel } from "@/components/TestimonialCarousel";
import { DirectionsMarquee } from "@/components/DirectionsMarquee";
import { useLanguage } from "@/context/LanguageContext";

const DEFAULT_HERO = ["/hero1.jpg", "/hero2.jpg", "/hero3.jpg"];

export default function Home() {
  const { t } = useLanguage();
  const [currentImage, setCurrentImage] = useState(0);
  const [phone, setPhone] = useState("+998 ");
  const [dynamicCourses, setDynamicCourses] = useState<any[]>([]);
  const [dynamicMentors, setDynamicMentors] = useState<any[]>([]);
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});
  const [testimonials, setTestimonials] = useState<any[]>([]);

  // Form states
  const [formName, setFormName] = useState("");
  const [formCourse, setFormCourse] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState("");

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

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    
    if (phone.length < 17) {
      setFormError("Iltimos, telefon raqamini to'liq kiriting");
      return;
    }
    if (!formName.trim()) {
      setFormError("Iltimos, ismingizni kiriting");
      return;
    }

    setFormLoading(true);
    try {
      const res = await fetch(`${baseUrl}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formName,
          phone,
          course: formCourse
        })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Xatolik yuz berdi");
      
      setFormSuccess(true);
      setFormName("");
      setPhone("+998 ");
      setFormCourse("");
      setTimeout(() => setFormSuccess(false), 5000);
    } catch (err: any) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  useEffect(() => {
    const heroImages = siteSettings.hero_image_1
      ? [siteSettings.hero_image_1, siteSettings.hero_image_2 || DEFAULT_HERO[1], siteSettings.hero_image_3 || DEFAULT_HERO[2]]
      : DEFAULT_HERO;
    const timer = setInterval(() => setCurrentImage(p => (p + 1) % heroImages.length), 5000);
    return () => clearInterval(timer);
  }, [siteSettings]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [coursesRes, mentorsRes, settingsRes, testimonialsRes] = await Promise.all([
          fetch(`${baseUrl}/api/courses`),
          fetch(`${baseUrl}/api/mentors`),
          fetch(`${baseUrl}/api/settings`),
          fetch(`${baseUrl}/api/testimonials`),
        ]);
        if (coursesRes.ok) setDynamicCourses(await coursesRes.json());
        if (mentorsRes.ok) setDynamicMentors(await mentorsRes.json());
        if (settingsRes.ok) setSiteSettings(await settingsRes.json());
        if (testimonialsRes.ok) setTestimonials(await testimonialsRes.json());
      } catch (error) {
        console.error('Failed to fetch data', error);
      }
    };
    fetchData();
  }, [baseUrl]);

  // Dynamic stats from settings, with fallbacks
  const stats = [
    { value: siteSettings.stat_1_value || "500+", label: siteSettings.stat_1_label || t('stat_graduates'), icon: Users },
    { value: siteSettings.stat_2_value || "4", label: siteSettings.stat_2_label || t('stat_directions'), icon: BookOpen },
    { value: siteSettings.stat_3_value || "5+", label: siteSettings.stat_3_label || t('stat_experience'), icon: TrendingUp },
    { value: siteSettings.stat_4_value || "24/7", label: siteSettings.stat_4_label || t('stat_coworking'), icon: Clock },
  ];

  // Dynamic hero images
  const heroImages = [
    siteSettings.hero_image_1 || "/hero1.jpg",
    siteSettings.hero_image_2 || "/hero2.jpg",
    siteSettings.hero_image_3 || "/hero3.jpg",
  ];
  
  const fallbackCourses = [
    { id: "f1", name: "Full-Stack Dasturlash", duration: `8 ${t('course_month')}`, price: "1 200 000", iconName: "Monitor", color: "#76C043", students: "180+" },
    { id: "f2", name: "Frontend React/Next.js", duration: `6 ${t('course_month')}`, price: "900 000",  iconName: "Layout",  color: "#4CAF50", students: "140+" },
    { id: "f3", name: "Backend Node.js",        duration: `6 ${t('course_month')}`, price: "900 000",  iconName: "Server",  color: "#2E7D32", students: "120+" },
    { id: "f4", name: "Mobile Flutter",         duration: `7 ${t('course_month')}`, price: "1 000 000",iconName: "Smartphone", color: "#388E3C", students: "90+" },
    { id: "f5", name: "DevOps Muhandisligi",    duration: `6 ${t('course_month')}`, price: "1 200 000",iconName: "Server", color: "#0288D1", students: "50+" },
    { id: "f6", name: "Kompyuter Savodxonligi", duration: `2 ${t('course_month')}`, price: "500 000",  iconName: "Monitor", color: "#9C27B0", students: "250+" },
    { id: "f7", name: "Ingliz Tili",            duration: `6 ${t('course_month')}`, price: "600 000",  iconName: "BookOpen", color: "#F44336", students: "300+" },
  ];
  const courses = dynamicCourses.length > 0 ? dynamicCourses : fallbackCourses;
  
  const fallbackMentors = [
    { id: 1, name: "Alisher",  role: "Mobile Developer",   tag: "Flutter & Dart",     experience: "3+ yil", students: "120+", image: null, colorGradient: "from-[#76C043] to-[#4CAF50]" },
    { id: 2, name: "Azizbek", role: "Full-Stack & DevOps", tag: "Front-end · Back-end",experience: "5+ yil", students: "200+", image: "/techer_1.jpg", colorGradient: "from-[#4CAF50] to-[#2E7D32]" },
    { id: 3, name: "Sardor",   role: "Data Scientist",      tag: "Python & AI",         experience: "4+ yil", students: "90+",  image: null, colorGradient: "from-[#388E3C] to-[#1B5E20]" },
    { id: 4, name: "Diyorbek", role: "UI/UX Designer",      tag: "Figma & Design",      experience: "4+ yil", students: "80+",  image: null, colorGradient: "from-[#76C043] to-[#388E3C]" },
  ];
  const mentors = dynamicMentors.length > 0 ? dynamicMentors : fallbackMentors;

  // Dynamic contact info
  const sitePhone = siteSettings.site_phone || "+998 93 117 58 47";
  const siteEmail = siteSettings.site_email || "info@itcenter.uz";
  const siteAddress = siteSettings.site_address || "Termiz shahri, Al Hakim At-Termiziy ko'chasi, 83-bino";
  const siteMapSrc = siteSettings.site_map_src || "https://yandex.uz/map-widget/v1/?ll=67.280823,37.236518&z=18&pt=67.280823,37.236518,pm2rdm";

  // Helper function to render correct icon if it's dynamic
  const renderCourseIcon = (icon: any, color: string) => {
    if (typeof icon === 'string') {
      const IconMap: any = { Monitor, Layout, Server, Smartphone, BookOpen };
      const IconComponent = IconMap[icon] || Monitor;
      return <IconComponent className="size-6" style={{ color }} />;
    }
    const IconComponent = icon || Monitor;
    return <IconComponent className="size-6" style={{ color }} />;
  };


  return (
    <main className="flex-1 overflow-x-hidden">

      {/* ─── 1. HERO ─── */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden">
        {/* Background images */}
        <div className="absolute inset-0">
          {heroImages.map((src, i) => (
            <div key={src} className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${i === currentImage ? "opacity-100" : "opacity-0"}`}
              style={{ backgroundImage: `url(${src})` }} />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>

        <div className="container mx-auto px-4 lg:px-8 relative z-10 py-20">
          <div className="max-w-2xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary font-semibold text-sm px-4 py-2 rounded-full mb-8">
              <span className="size-2 bg-primary rounded-full animate-pulse" />
              {t('hero_badge')}
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] mb-6 text-foreground">
              {t('hero_title_1')}<br />
              <span className="text-primary">{t('hero_title_2')}</span><br />
              {t('hero_title_3')}
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed max-w-lg">
              {t('hero_desc')}
            </p>

            <div className="flex flex-wrap gap-4">
              <Link href="#contact-form"
                className="h-13 px-8 py-3.5 bg-primary text-white font-bold rounded-xl flex items-center gap-2 hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 transition-all text-base">
                {t('cta_enroll')} <ArrowRight className="size-5" />
              </Link>
              <Link href="/courses"
                className="h-13 px-8 py-3.5 bg-background border-2 border-border text-foreground font-bold rounded-xl flex items-center gap-2 hover:border-primary hover:-translate-y-0.5 transition-all text-base">
                <Play className="size-4 text-primary fill-primary" /> {t('hero_btn_courses')}
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="flex flex-wrap items-center gap-8 md:gap-12 mt-12 pt-10 border-t border-border/50">
              {stats.map((s, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
                    <s.icon className="size-6 text-primary" />
                  </div>
                  <div>
                    <div className="text-3xl md:text-4xl font-black text-foreground">{s.value}</div>
                    <div className="text-sm text-muted-foreground font-semibold">{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Slide dots */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {heroImages.map((_, i) => (
            <button key={i} onClick={() => setCurrentImage(i)}
              className={`rounded-full transition-all ${i === currentImage ? "w-8 h-2 bg-primary" : "w-2 h-2 bg-primary/30"}`} />
          ))}
        </div>
      </section>

      {/* ─── 2. FEATURES BAR ─── */}
      <section className="bg-primary py-8 md:py-10">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            {[
              { icon: Zap,       label: t('feat_1') },
              { icon: Shield,    label: t('feat_2') },
              { icon: Users,     label: t('feat_3') },
              { icon: TrendingUp,label: t('feat_4') },
            ].map((f, i) => (
              <div key={i} className="flex items-center justify-center md:justify-start gap-4 text-white">
                <f.icon className="size-8 md:size-10 shrink-0 opacity-100" />
                <span className="font-bold text-base md:text-xl leading-tight">{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 3. ABOUT ─── */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div data-aos="fade-right">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-semibold px-4 py-1.5 rounded-full mb-6">
                {t('about_badge')}
              </div>
              <h2 className="text-4xl md:text-5xl font-black mb-6 leading-tight">
                {t('about_title')}
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed mb-8">
                {t('about_desc')}
              </p>
              <ul className="space-y-3 mb-8">
                {[t('about_li_1'), t('about_li_2'), t('about_li_3'), t('about_li_4')].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-foreground font-medium">
                    <CheckCircle2 className="size-5 text-primary shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/about" className="inline-flex items-center gap-2 text-primary font-bold hover:gap-3 transition-all">
                {t('about_more')} <ArrowRight className="size-4" />
              </Link>
            </div>

            <div data-aos="fade-left" className="relative">
              <div className="grid grid-cols-2 gap-4">
                <img src="/hero1.jpg" alt="IT Center" className="rounded-2xl w-full h-52 object-cover" />
                <img src="/hero2.jpg" alt="IT Center" className="rounded-2xl w-full h-52 object-cover mt-8" />
                <img src="/hero3.jpg" alt="IT Center" className="rounded-2xl w-full h-40 object-cover -mt-4" />
                <div className="rounded-2xl bg-primary p-6 flex flex-col justify-center mt-4">
                  <div className="text-4xl font-black text-white mb-1">500+</div>
                  <div className="text-white/80 font-semibold text-sm">{t('about_success')}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 4. DIRECTIONS MARQUEE ─── */}
      <section className="py-20 bg-primary/5 border-y border-primary/10">
        <div className="container mx-auto px-4 mb-12">
          <div data-aos="fade-up" className="text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-semibold px-4 py-1.5 rounded-full mb-4">{t('course_badge')}</div>
            <h2 className="text-3xl md:text-5xl font-black mb-4">{t('course_title_1')}</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">{t('course_desc_1')}</p>
          </div>
        </div>
        <DirectionsMarquee />
      </section>

      {/* ─── 5. COURSES ─── */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-14 gap-4">
            <div data-aos="fade-right">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-semibold px-4 py-1.5 rounded-full mb-4">{t('course_badge_2')}</div>
              <h2 className="text-3xl md:text-5xl font-black leading-tight">{t('course_title_2')}</h2>
            </div>
            <Link href="/courses" data-aos="fade-left" className="flex items-center gap-2 text-primary font-bold hover:gap-3 transition-all shrink-0">
              {t('course_more')} <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {courses.map((course, i) => (
              <Link href={`/courses/${course.id || 'f'+(i+1)}`} key={i} data-aos="fade-up" data-aos-delay={i * 100}
                className="group bg-background border border-border rounded-2xl overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 block">
                {/* Top color bar */}
                <div className="h-1.5 w-full" style={{ backgroundColor: course.color }} />
                <div className="p-6">
                  <div className="size-12 rounded-xl flex items-center justify-center mb-5" style={{ backgroundColor: course.color + "18" }}>
                    {renderCourseIcon(course.icon || course.iconName, course.color)}
                  </div>
                  <h3 className="font-bold text-lg mb-2 group-hover:text-primary transition-colors leading-snug">{course.name}</h3>
                  <p className="text-muted-foreground text-sm mb-5">{t('course_desc_short')}</p>

                  <div className="flex items-center justify-between text-sm mb-5">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Clock className="size-3.5" /> {course.duration || course.dur}
                    </div>
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Users className="size-3.5" /> {course.students}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <div>
                      <div className="font-black text-foreground">{course.price} <span className="text-xs font-normal text-muted-foreground">{t('course_price')}</span></div>
                    </div>
                    <div 
                      className="size-9 rounded-xl flex items-center justify-center transition-all"
                      style={{ backgroundColor: course.color + "18", color: course.color }}>
                      <ChevronRight className="size-4" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 6. MENTORS ─── */}
      <section className="py-24 bg-primary/5 border-y border-primary/10" id="mentors">
        <div className="container mx-auto px-4 lg:px-8">
          <div data-aos="fade-up" className="text-center mb-14">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-semibold px-4 py-1.5 rounded-full mb-4">{t('mentor_badge')}</div>
            <h2 className="text-3xl md:text-5xl font-black mb-4">{t('mentor_title')}</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">{t('mentor_desc')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {mentors.slice(0, 4).map((m, i) => (
              <Link href={`/mentors/${m.id}`} key={i} data-aos="fade-up" data-aos-delay={i * 80}
                className="group bg-background rounded-2xl overflow-hidden border border-border hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="h-64 bg-secondary overflow-hidden relative">
                  {m.image ? (
                    <img src={m.image} alt={m.name} className="w-full h-full object-cover object-[center_15%] group-hover:scale-105 transition-transform duration-700" />
                  ) : (
                    <div className={`w-full h-full bg-gradient-to-br ${m.colorGradient} flex flex-col items-center justify-center gap-3`}>
                      <div className="size-20 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                        <span className="text-white font-black text-4xl">{m.name[0]}</span>
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-colors" />
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-primary text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">{m.tag}</div>
                </div>

                <div className="p-5 text-center">
                  <h3 className="font-extrabold text-xl mb-0.5 group-hover:text-primary transition-colors">{m.name}</h3>
                  <p className="text-primary text-sm font-semibold mb-4">{m.role}</p>

                  <div className="flex gap-2 mb-4">
                    <div className="flex-1 bg-primary/5 rounded-xl py-2">
                      <div className="font-black text-base text-primary">{m.experience}</div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">{t('mentor_exp')}</div>
                    </div>
                    <div className="flex-1 bg-primary/5 rounded-xl py-2">
                      <div className="font-black text-base text-primary">{m.students}</div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wide font-semibold">{t('mentor_students')}</div>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-primary text-xs font-bold group-hover:gap-2.5 transition-all">
                    {t('mentor_profile')} <ArrowRight className="size-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/mentors"
              className="inline-flex items-center gap-2 border-2 border-primary text-primary font-bold px-8 py-3.5 rounded-xl hover:bg-primary hover:text-white transition-all">
              {t('mentor_all')} <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 7. TESTIMONIALS ─── */}
      <section className="py-24 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 bg-[repeating-linear-gradient(45deg,white_0,white_1px,transparent_0,transparent_50%)] bg-[length:20px_20px]" />
        <div className="container mx-auto px-4 relative z-10">
          <div data-aos="fade-up" className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-white/15 text-white text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
              <Star className="size-4 fill-yellow-300 text-yellow-300" /> {t('testi_badge')}
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-white mb-4">{t('testi_title')}</h2>
            <p className="text-white/70 text-lg max-w-xl mx-auto">{t('testi_desc')}</p>
          </div>
          {testimonials.length > 0 ? (
            <TestimonialCarousel testimonials={testimonials} />
          ) : (
            <TestimonialCarousel />
          )}
        </div>
      </section>

      {/* ─── 8. MAP ─── */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div data-aos="fade-up" className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-semibold px-4 py-1.5 rounded-full mb-4">{t('map_badge')}</div>
            <h2 className="text-3xl md:text-5xl font-black mb-4">{t('map_title')}</h2>
            <p className="text-muted-foreground text-lg">{t('map_desc')}</p>
          </div>
          
          <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8 items-stretch">
            {/* Info Card */}
            <div data-aos="fade-right" className="lg:w-1/3 bg-background border border-border shadow-xl rounded-2xl p-8 flex flex-col justify-center space-y-8">
              <h3 className="text-2xl font-bold text-foreground border-b border-border pb-4">Bog'lanish uchun</h3>
              
              <div className="flex items-start gap-4 group">
                <div className="size-12 rounded-xl bg-primary/10 group-hover:bg-primary flex items-center justify-center text-primary group-hover:text-primary-foreground shrink-0 transition-all">
                  <MapPin className="size-6" />
                </div>
                <div>
                  <div className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mb-1">Manzil</div>
                  <p className="font-bold text-foreground leading-snug">{siteAddress}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4 group">
                <div className="size-12 rounded-xl bg-primary/10 group-hover:bg-primary flex items-center justify-center text-primary group-hover:text-primary-foreground shrink-0 transition-all">
                  <Phone className="size-6" />
                </div>
                <div>
                  <div className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mb-1">Telefon</div>
                  <a href={`tel:${sitePhone.replace(/ /g, '')}`} className="font-black text-xl text-foreground hover:text-primary transition-colors block mt-1">{sitePhone}</a>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="size-12 rounded-xl bg-primary/10 group-hover:bg-primary flex items-center justify-center text-primary group-hover:text-primary-foreground shrink-0 transition-all">
                  <Mail className="size-6" />
                </div>
                <div>
                  <div className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mb-1">Email</div>
                  <a href={`mailto:${siteEmail}`} className="font-bold text-foreground hover:text-primary transition-colors">{siteEmail}</a>
                </div>
              </div>
            </div>

            {/* Map */}
            <div data-aos="zoom-in" className="lg:w-2/3 rounded-2xl overflow-hidden border border-border shadow-xl min-h-[450px]">
              <iframe
                src={siteMapSrc}
                width="100%" height="100%" style={{ border: 0, minHeight: '100%' }}
                allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─── 9. CONTACT FORM ─── */}
      <section id="contact-form" className="py-24 bg-primary/5 border-t border-primary/10">
        <div className="container mx-auto px-4 max-w-5xl">
          <div data-aos="fade-up" className="text-center mb-14">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-semibold px-4 py-1.5 rounded-full mb-4">{t('contact_badge')}</div>
            <h2 className="text-3xl md:text-5xl font-black mb-4">{t('contact_title')}</h2>
            <p className="text-muted-foreground text-lg">{t('contact_desc')}</p>
          </div>

          <div data-aos="zoom-in" className="grid grid-cols-1 lg:grid-cols-2 gap-0 bg-background rounded-3xl overflow-hidden border border-border shadow-2xl min-h-[500px]">
            {/* Left Image */}
            <div className="relative w-full h-64 lg:h-full">
              <img 
                src="/hero1.jpg" 
                alt="IT Center Binosi" 
                className="w-full h-full object-cover absolute inset-0"
              />
              <div className="absolute inset-0 bg-primary/20 backdrop-blur-[2px]" />
            </div>

            {/* Right form */}
            <div className="p-8 md:p-12 flex flex-col justify-center bg-background">
              <h3 className="text-2xl font-bold mb-2">{t('form_title')}</h3>
              <p className="text-muted-foreground text-sm mb-8">Ma'lumotlaringizni qoldiring, biz sizga tez orada aloqaga chiqamiz.</p>
              
              <form className="space-y-5" onSubmit={handleFormSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold">{t('form_name')}</label>
                    <input type="text" value={formName} onChange={e => setFormName(e.target.value)} className="w-full h-11 border-2 border-input rounded-xl px-4 text-sm bg-background focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all" placeholder="Ali Valiyev" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold">{t('form_phone')}</label>
                    <input 
                      type="tel" 
                      value={phone}
                      onChange={handlePhoneChange}
                      className="w-full h-11 border-2 border-input rounded-xl px-4 text-sm bg-background focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all" 
                      placeholder="+998 __ ___ __ __" 
                    />
                  </div>
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold">{t('form_direction')}</label>
                  <select value={formCourse} onChange={e => setFormCourse(e.target.value)} className="w-full h-11 border-2 border-input rounded-xl px-4 text-sm bg-background focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all cursor-pointer appearance-none">
                    <option value="">{t('form_select')}</option>
                    <option>Full-Stack Dasturlash</option>
                    <option>Frontend Dasturlash</option>
                    <option>Backend Dasturlash</option>
                    <option>Mobil Dasturlash (Flutter)</option>
                    <option>Kompyuter Savodxonligi</option>
                    <option>DevOps Muhandisligi</option>
                    <option>Ingliz Tili</option>
                  </select>
                </div>
                
                {formError && <p className="text-red-500 text-sm font-bold text-center">{formError}</p>}
                {formSuccess && <p className="text-green-500 text-sm font-bold text-center">So'rovingiz muvaffaqiyatli yuborildi! Tez orada aloqaga chiqamiz.</p>}

                <button type="submit" disabled={formLoading}
                  className="w-full h-12 rounded-xl bg-primary text-white font-bold text-base flex items-center justify-center gap-2 hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 transition-all mt-4 disabled:opacity-50">
                  {formLoading ? "Yuborilmoqda..." : <>{t('form_submit')} <Send className="size-4" /></>}
                </button>
                
                <p className="text-center text-xs text-muted-foreground flex items-center justify-center gap-1.5 mt-4">
                  <CheckCircle2 className="size-3.5 text-primary" /> {t('form_secure')}
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
