"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { API_BASE_URL, resolveImageUrl } from "@/lib/api";

export interface FaqItem {
  q: string;
  a: string;
}

export interface ProcessStepItem {
  num: string;
  title: string;
  desc: string;
}

export interface DirectionItem {
  name: string;
  tag: string;
}

export const DEFAULT_FAQS: FaqItem[] = [
  {
    q: "IT sohasi va dasturlashni mutlaqo noldan o'rganish mumkinmi?",
    a: "Ha. Barcha yo'nalishlar boshlang'ich darajadan boshlanadi. Sizga faqat o'rganishga ishtiyoq va kompyuterdan boshlang'ich foydalanish ko'nikmasi kifoya. Zarur bo'lsa, IT Foundation kursidan boshlashingiz mumkin.",
  },
  {
    q: "Online va Offline darslar bir-biridan nimasi bilan farq qiladi?",
    a: "O'quv dasturi, mentorlar va amaliy topshiriqlar bir xil. Offline formatda Termizdagi markazimizda jonli darslar va 24/7 coworking zonasidan foydalanasiz. Online formatda esa O'zbekistonning istalgan joyidan jonli efirlar, dars yozuvlari va mentor tekshiruvi orqali o'qiysiz.",
  },
  {
    q: "Darslar haftada necha kun va qaysi vaqtlarda o'tiladi?",
    a: "Guruhlar haftada 3 kun, har bir dars 2 soatdan olib boriladi. Ertalabki, tushdan keyingi va kechki guruhlar mavjud bo'lib, o'qish yoki ish vaqtingizga qarab tanlashingiz mumkin.",
  },
  {
    q: "Kursni tugatgandan keyin sertifikat va ishga kirishda yordam beriladimi?",
    a: "Kursni muvaffaqiyatli yakunlagan o'quvchilarga rasmiy sertifikat topshiriladi. Shuningdek, rezyume tuzish, GitHub portfolioni tartiblash va texnik suhbatlarga tayyorlashda amaliy yordam beramiz.",
  },
  {
    q: "Birinchi darsga qatnashib ko'rish mumkinmi?",
    a: "Ha, ariza qoldirganingizdan so'ng maslahatchimiz siz bilan bog'lanib, yo'nalishingiz bo'yicha ochiq sinov darsiga taklif qiladi.",
  },
];

export const DEFAULT_PROCESS_STEPS: ProcessStepItem[] = [
  {
    num: "01",
    title: "Intensiv amaliyot",
    desc: "80% amaliyot — har bir mavzu kod yozish va loyiha topshirig'i bilan mustahkamlanadi.",
  },
  {
    num: "02",
    title: "Tajribali mentorlar",
    desc: "Amaliy loyihalarda ishlagan mutaxassislardan dars va doimiy kod-revyu.",
  },
  {
    num: "03",
    title: "Kichik guruhlar",
    desc: "Har bir o'quvchiga e'tibor yetishi uchun ixcham guruhlar va assistant mentorlar.",
  },
  {
    num: "04",
    title: "Karyera va natija",
    desc: "Bitiruv loyihasi, rasmiy sertifikat, rezyume va suhbatlarga tayyorgarlik.",
  },
];

export const DEFAULT_DIRECTIONS: DirectionItem[] = [
  { name: "Data Analitika", tag: "Python & SQL" },
  { name: "Sun'iy Intellekt", tag: "ML & LLM" },
  { name: "Flutter (Mobil)", tag: "iOS & Android" },
  { name: "Front-end", tag: "React & Next.js" },
  { name: "Back-end", tag: "Node.js & Python" },
  { name: "Full-stack", tag: "Web Systems" },
  { name: "DevOps", tag: "Docker & Cloud" },
  { name: "Kiber xavfsizlik", tag: "Network & Sec" },
  { name: "Kompyuter savodxonligi", tag: "Office & IT" },
  { name: "Ingliz tili", tag: "IELTS & IT English" },
  { name: "IT Kids", tag: "8-14 yosh" },
  { name: "IT Foundation", tag: "Boshlang'ich" },
  { name: "Grafik Dizayn", tag: "Figma & Adobe" },
];

export const DEFAULT_SITE_SETTINGS: Record<string, string> = {
  site_name: "IT Center Surxondaryo",
  site_slogan: "Kelajak kasblarini biz bilan professional o'rganing!",
  site_logo: "/logo.jpg",
  hero_top_label: "Offline (Termiz) • Online (O'zbekiston bo'ylab)",
  hero_image_1: "/hero1.jpg",
  hero_image_2: "/hero2.jpg",
  hero_image_3: "/hero3.jpg",
  about_image_1: "/hero1.jpg",
  about_image_2: "/hero2.jpg",
  about_image_3: "/hero3.jpg",
  contact_image: "/hero1.jpg",
  certificate_image: "/certificate.png",
  stat_1_value: "500+",
  stat_1_label: "Bitiruvchilar",
  stat_2_value: "8+",
  stat_2_label: "Yo'nalishlar",
  stat_3_value: "5+",
  stat_3_label: "Yillik tajriba",
  stat_4_value: "24/7",
  stat_4_label: "Coworking",
  site_phone: "+998 93 117 58 47",
  site_email: "info@itcenter.uz",
  site_address: "Termiz shahri, Al Hakim At-Termiziy ko'chasi, 83-bino",
  site_work_hours: "Dush - Shan: 09:00 - 21:00",
  site_map_src:
    "https://yandex.uz/map-widget/v1/?ll=67.280823,37.236518&z=18&pt=67.280823,37.236518,pm2rdm",
  social_telegram: "https://t.me/it_park_surxandaryo",
  social_instagram: "https://www.instagram.com/it_park_surxondaryo",
  social_youtube: "https://youtube.com",
  support_telegram: "https://t.me/it_park_surxondaryo",
  // Formats section
  formats_title: "Sizga qulay formatda o'qing",
  formats_desc:
    "Markazimizda an'anaviy markaz ichidagi darslar bilan birga, masofaviy online guruhlar ham yo'lga qo'yilgan.",
  offline_badge: "Markazda (Termiz)",
  offline_title: "Offline ta'lim",
  offline_desc:
    "O'quv xonalarimizda mentor va guruhdoshlar bilan yuzma-yuz muhitda chuqur o'rganing.",
  offline_bullets: JSON.stringify([
    "Haftada 3 kun markazda jonli amaliy darslar",
    "24/7 ochiq coworking va tezkor Wi-Fi hududi",
    "Yordamchi mentorlar bilan individual ishlash",
  ]),
  online_badge: "Masofaviy (Istalgan joydan)",
  online_title: "Online ta'lim",
  online_desc:
    "Uydan chiqmasdan yoki o'qish/ishdan bo'sh vaqtda sifatli IT ta'lim oling.",
  online_bullets: JSON.stringify([
    "Mentor bilan jonli efir darslar va savol-javob",
    "Barcha darslarning yozib olingan video bazasi",
    "Uy vazifalari tekshiruvi va yopiq Telegram guruh",
  ]),
  // Process section
  process_title: "Ta'lim jarayoni qanday tashkil etilgan?",
  process_desc:
    "Har bir o'quvchi kurs davomida nazariyadan ko'ra ko'proq real loyihalar ustida ishlaydi. Offline va online o'quvchilar uchun dastur sifati bir xil nazorat qilinadi.",
  site_process_steps: JSON.stringify(DEFAULT_PROCESS_STEPS),
  // Directions marquee
  site_directions: JSON.stringify(DEFAULT_DIRECTIONS),
  // FAQ section
  faq_title: "Ko'p beriladigan savollar",
  faq_desc: "Kurslar, format va to'lovlar bo'yicha asosiy ma'lumotlar",
  site_faqs: JSON.stringify(DEFAULT_FAQS),
  // TechJobs Portal dynamic stats & texts
  jobs_show_stats: "true",
  jobs_stat_1_value: "",
  jobs_stat_1_label: "Faol vakansiyalar",
  jobs_stat_2_value: "",
  jobs_stat_2_label: "IT mutaxassislar",
  jobs_stat_3_value: "",
  jobs_stat_3_label: "Hamkor kompaniyalar",
  jobs_stat_4_value: "180+",
  jobs_stat_4_label: "Ishga joylashgan bitiruvchilar",
  jobs_hero_badge: "",
  jobs_hero_title: "",
  jobs_hero_desc: "",
  jobs_featured_skills: "React, Next.js, Node.js, Flutter, TypeScript, Figma, Python",
};

interface SiteContextValue {
  settings: Record<string, string>;
  courses: any[];
  mentors: any[];
  testimonials: any[];
  blogPosts: any[];
  loading: boolean;
  getSetting: (key: string) => string;
  getSettingImage: (key: string, fallback?: string) => string;
  getSettingJson: <T>(key: string, fallback: T) => T;
  refreshSiteData: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Record<string, string>>(DEFAULT_SITE_SETTINGS);
  const [courses, setCourses] = useState<any[]>([]);
  const [mentors, setMentors] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [blogPosts, setBlogPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshSiteData = useCallback(async () => {
    try {
      const [settingsRes, coursesRes, mentorsRes, testimonialsRes, blogRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/settings`, { cache: "no-store" }),
        fetch(`${API_BASE_URL}/api/courses`, { cache: "no-store" }),
        fetch(`${API_BASE_URL}/api/mentors`, { cache: "no-store" }),
        fetch(`${API_BASE_URL}/api/testimonials`, { cache: "no-store" }),
        fetch(`${API_BASE_URL}/api/blog`, { cache: "no-store" }),
      ]);

      if (settingsRes.ok) {
        const data = await settingsRes.json();
        const cleaned: Record<string, string> = {};
        for (const [k, v] of Object.entries(data || {})) {
          if (typeof v === "string" && v.trim() !== "") {
            cleaned[k] = v;
          }
        }
        setSettings({ ...DEFAULT_SITE_SETTINGS, ...cleaned });
      }
      if (coursesRes.ok) setCourses(await coursesRes.json());
      if (mentorsRes.ok) setMentors(await mentorsRes.json());
      if (testimonialsRes.ok) setTestimonials(await testimonialsRes.json());
      if (blogRes.ok) setBlogPosts(await blogRes.json());
    } catch (error) {
      console.error("Failed to load site data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
    const onFocus = () => {
      refreshSiteData();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refreshSiteData]);

  const getSetting = useCallback(
    (key: string) => settings[key] || DEFAULT_SITE_SETTINGS[key] || "",
    [settings]
  );

  const getSettingImage = useCallback(
    (key: string, fallback = "") =>
      resolveImageUrl(settings[key], fallback || DEFAULT_SITE_SETTINGS[key] || ""),
    [settings]
  );

  const getSettingJson = useCallback(
    <T,>(key: string, fallback: T): T => {
      const raw = settings[key] || DEFAULT_SITE_SETTINGS[key];
      if (!raw) return fallback;
      try {
        const parsed = JSON.parse(raw);
        return parsed ?? fallback;
      } catch {
        return fallback;
      }
    },
    [settings]
  );

  return (
    <SiteContext.Provider
      value={{
        settings,
        courses,
        mentors,
        testimonials,
        blogPosts,
        loading,
        getSetting,
        getSettingImage,
        getSettingJson,
        refreshSiteData,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error("useSiteData must be used within SiteProvider");
  }
  return ctx;
}
