"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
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
    q: "IT sohasi va dasturlaşni mutlaqo noldan örganiş mumkinmi?",
    a: "Ha. Barça yönalişlar boşlanğiç darajadan boşlanadi. Sizga faqat örganişga iştiyoq va kompyuterdan boşlanğiç foydalaniş könikmasi kifoya. Zarur bölsa, IT Foundation kursidan boşlaşingiz mumkin.",
  },
  {
    q: "Online va Offline darslar bir-biridan nimasi bilan farq qiladi?",
    a: "Öquv dasturi, mentorlar va amaliy topşiriqlar bir xil. Offline formatda Termizdagi markazimizda jonli darslar va 24/7 coworking zonasidan foydalanasiz. Online formatda esa Özbekistonning istalgan joyidan jonli efirlar, dars yozuvlari va mentor tekşiruvi orqali öqiysiz.",
  },
  {
    q: "Darslar haftada neça kun va qaysi vaqtlarda ötiladi?",
    a: "Guruhlar haftada 3 kun, har bir dars 2 soatdan olib boriladi. Ertalabki, tuşdan keyingi va keçki guruhlar mavjud bölib, öqiş yoki iş vaqtingizga qarab tanlaşingiz mumkin.",
  },
  {
    q: "Kursni tugatgandan keyin sertifikat va işga kirişda yordam beriladimi?",
    a: "Kursni muvaffaqiyatli yakunlagan öquvçilarga rasmiy sertifikat topşiriladi. Şuningdek, rezyume tuziş, GitHub portfolioni tartiblaş va texnik suhbatlarga tayyorlaşda amaliy yordam beramiz.",
  },
  {
    q: "Birinçi darsga qatnaşib köriş mumkinmi?",
    a: "Ha, ariza qoldirganingizdan söng maslahatçimiz siz bilan boğlanib, yönalişingiz böyiça oçiq sinov darsiga taklif qiladi.",
  },
];

export const DEFAULT_PROCESS_STEPS: ProcessStepItem[] = [
  {
    num: "01",
    title: "Intensiv amaliyot",
    desc: "80% amaliyot — har bir mavzu kod yoziş va loyiha topşiriği bilan mustahkamlanadi.",
  },
  {
    num: "02",
    title: "Tajribali mentorlar",
    desc: "Amaliy loyihalarda işlagan mutaxassislardan dars va doimiy kod-revyu.",
  },
  {
    num: "03",
    title: "Kiçik guruhlar",
    desc: "Har bir öquvçiga eʼtibor yetişi uçun ixçam guruhlar va assistant mentorlar.",
  },
  {
    num: "04",
    title: "Karyera va natija",
    desc: "Bitiruv loyihasi, rasmiy sertifikat, rezyume va suhbatlarga tayyorgarlik.",
  },
];

export const DEFAULT_DIRECTIONS: DirectionItem[] = [
  { name: "Data Analitika", tag: "Python & SQL" },
  { name: "Sunʼiy Intellekt", tag: "ML & LLM" },
  { name: "Flutter (Mobil)", tag: "iOS & Android" },
  { name: "Front-end", tag: "React & Next.js" },
  { name: "Back-end", tag: "Node.js & Python" },
  { name: "Full-stack", tag: "Web Systems" },
  { name: "DevOps", tag: "Docker & Cloud" },
  { name: "Kiber xavfsizlik", tag: "Network & Sec" },
  { name: "Kompyuter savodxonligi", tag: "Office & IT" },
  { name: "Ingliz tili", tag: "IELTS & IT English" },
  { name: "IT Kids", tag: "8-14 yoş" },
  { name: "IT Foundation", tag: "Boşlanğiç" },
  { name: "Grafik Dizayn", tag: "Figma & Adobe" },
];

export const DEFAULT_SITE_SETTINGS: Record<string, string> = {
  site_name: "IT Center Surxondaryo",
  site_slogan: "Kelajak kasblarini biz bilan professional örganing!",
  site_logo: "/logo.jpg",
  hero_top_label: "Offline (Termiz) • Online (Özbekiston böylab)",
  hero_image_1: "/hero1.jpg",
  hero_image_2: "/hero2.jpg",
  hero_image_3: "/hero3.jpg",
  about_image_1: "/hero1.jpg",
  about_image_2: "/hero2.jpg",
  about_image_3: "/hero3.jpg",
  contact_image: "/hero1.jpg",
  certificate_image: "/certificate.png",
  stat_1_value: "500+",
  stat_1_label: "Bitiruvçilar",
  stat_2_value: "8+",
  stat_2_label: "Yönalişlar",
  stat_3_value: "5+",
  stat_3_label: "Yillik tajriba",
  stat_4_value: "24/7",
  stat_4_label: "Coworking",
  site_phone: "+998 93 117 58 47",
  site_email: "info@itcenter.uz",
  site_address: "Termiz şahri, Al Hakim At-Termiziy köçasi, 83-bino",
  site_work_hours: "Duş - Şan: 09:00 - 21:00",
  site_map_src:
    "https://yandex.uz/map-widget/v1/?ll=67.280823,37.236518&z=18&pt=67.280823,37.236518,pm2rdm",
  social_telegram: "https://t.me/it_park_surxandaryo",
  social_instagram: "https://www.instagram.com/ict.uzbekistan/",
  social_youtube: "https://youtube.com/@ictuzbekistan?si=5i_D-AC_Ws99hlNo",
  support_telegram: "https://t.me/it_park_surxondaryo",
  admin_tg_username: "@it_park_surxondaryo",
  // Formats section
  formats_title: "Sizga qulay formatda öqing",
  formats_desc:
    "Markazimizda anʼanaviy markaz içidagi darslar bilan birga, masofaviy online guruhlar ham yölga qöyilgan.",
  offline_badge: "Markazda (Termiz)",
  offline_title: "Offline taʼlim",
  offline_desc:
    "Öquv xonalarimizda mentor va guruhdoşlar bilan yuzma-yuz muhitda çuqur örganing.",
  offline_bullets: JSON.stringify([
    "Haftada 3 kun markazda jonli amaliy darslar",
    "24/7 oçiq coworking va tezkor Wi-Fi hududi",
    "Yordamçi mentorlar bilan individual işlaş",
  ]),
  online_badge: "Masofaviy (Istalgan joydan)",
  online_title: "Online taʼlim",
  online_desc:
    "Uydan çiqmasdan yoki öqiş/işdan böş vaqtda sifatli IT taʼlim oling.",
  online_bullets: JSON.stringify([
    "Mentor bilan jonli efir darslar va savol-javob",
    "Barça darslarning yozib olingan video bazasi",
    "Uy vazifalari tekşiruvi va yopiq Telegram guruh",
  ]),
  // Process section
  process_title: "Taʼlim jarayoni qanday taşkil etilgan?",
  process_desc:
    "Har bir öquvçi kurs davomida nazariyadan köra köproq real loyihalar ustida işlaydi. Offline va online öquvçilar uçun dastur sifati bir xil nazorat qilinadi.",
  site_process_steps: JSON.stringify(DEFAULT_PROCESS_STEPS),
  // Directions marquee
  site_directions: JSON.stringify(DEFAULT_DIRECTIONS),
  // FAQ section
  faq_title: "Köp beriladigan savollar",
  faq_desc: "Kurslar, format va tölovlar böyiça asosiy maʼlumotlar",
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
  jobs_stat_4_label: "Işga joylaşgan bitiruvçilar",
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
  const inFlightRef = useRef<Promise<void> | null>(null);

  const refreshSiteData = useCallback(async () => {
    if (inFlightRef.current) return inFlightRef.current;
    const run = (async () => {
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
        inFlightRef.current = null;
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("itc-aos-refresh"));
        }
      }
    })();
    inFlightRef.current = run;
    return run;
  }, []);

  useEffect(() => {
    let active = true;
    const syncSiteData = async () => {
      if (!active) return;
      await refreshSiteData();
    };
    void Promise.resolve().then(syncSiteData);
    let lastFetch = Date.now();
    const onFocus = () => {
      if (Date.now() - lastFetch > 60_000) {
        lastFetch = Date.now();
        void refreshSiteData();
      }
    };
    window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
    };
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
