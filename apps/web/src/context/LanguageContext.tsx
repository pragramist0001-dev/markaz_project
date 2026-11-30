"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { API_BASE_URL } from '@/lib/api';

type Language = 'uz' | 'ru' | 'en';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
  refreshContent: () => Promise<void>;
}

const translations = {
  uz: {
    // Navbar & Global
    nav_home: "Bosh sahifa",
    nav_courses: "Kurslar",
    nav_mentors: "Mentorlar",
    nav_about: "Markaz haqida",
    nav_contact: "Aloqa",
    cta_enroll: "Kursga yozilish",
    lang_uz: "O'zbekcha",
    lang_ru: "Русский",
    lang_en: "English",

    // Hero
    hero_badge: "2026-yil qabuli ochiq — O'rinlar cheklangan",
    hero_title_1: "IT kasbini",
    hero_title_2: "professional",
    hero_title_3: "darajada o'rgan",
    hero_desc: "Sanoat standarti darajasidagi ta'lim. Amaliy loyihalar, kuchli mentorlar va kafolatlangan natija.",
    hero_btn_courses: "Kurslarni ko'rish",
    stat_graduates: "Bitiruvchi",
    stat_directions: "Yo'nalish",
    stat_experience: "Yil tajriba",
    stat_coworking: "Coworking",

    // Features
    feat_1: "Intensiv ta'lim",
    feat_2: "Sertifikat",
    feat_3: "Kichik guruhlar",
    feat_4: "Kafolatlangan natija",

    // About
    about_badge: "Markaz haqida",
    about_title: "Zamonaviy ta'lim va Coworking muhiti",
    about_desc: "Biz shunchaki o'quv markazi emasmiz. IT Center — bu yoshlarni kelajak texnologiyalariga tayyorlaydigan, ularga amaliy loyihalar va networking imkoniyatlarini taqdim etuvchi ekotizimdir.",
    about_li_1: "Amaliy loyihalar asosida o'qitish",
    about_li_2: "Senior mentorlar bilan ishlash",
    about_li_3: "Kurs tuggandan so'ng ish joyi",
    about_li_4: "24/7 ochiq coworking xonasi",
    about_more: "Batafsil o'qish",
    about_success: "Muvaffaqiyatli bitiruvchilar",

    // Courses
    course_badge: "Ta'lim yo'nalishlari",
    course_title_1: "Biz o'rgatadigan yo'nalishlar",
    course_desc_1: "Sanoatda eng ko'p talab qilinadigan, zamonaviy va yuqori maoshli IT kasblari.",
    course_badge_2: "Kurslar",
    course_title_2: "Ommabop Kurslarimiz",
    course_more: "Barchasini ko'rish",
    course_month: "oy",
    course_price: "so'm/oy",
    course_desc_short: "Noldan professional darajagacha. Real proyektlar ustida ishlash.",

    // Mentors
    mentor_badge: "Jamoamiz",
    mentor_title: "Kuchli Mentorlar",
    mentor_desc: "Har biri o'z yo'nalishida Senior darajasiga yetgan mutaxassislar.",
    mentor_exp: "Tajriba",
    mentor_students: "O'quvchi",
    mentor_profile: "Profilni ko'rish",
    mentor_all: "Barcha mentorlarni ko'rish",

    // Testimonials
    testi_badge: "O'quvchilar fikri",
    testi_title: "O'quvchilarimiz Natijalari",
    testi_desc: "Bizning eng katta yutug'imiz — shogirdlarimizning muvaffaqiyatidir.",

    // Map
    map_badge: "Lokatsiya",
    map_title: "Bizning Manzil",
    map_desc: "Markazimiz shahar markazida, qulay joylashgan.",

    // Contact
    contact_badge: "Aloqa",
    contact_title: "Birinchi qadamni tashlang",
    contact_desc: "Hoziroq ro'yxatdan o'ting va kelajak kasbini o'rganishni boshlang.",
    contact_box_title: "Biz bilan bog'laning",
    contact_box_desc: "Savollaringiz bormi? Bizga yozing yoki qo'ng'iroq qiling.",
    contact_social: "Ijtimoiy tarmoqlar",
    form_title: "Ro'yxatdan o'tish",
    form_name: "Ismingiz",
    form_phone: "Telefon raqam",
    form_direction: "Yo'nalish",
    form_select: "Tanlang...",
    form_submit: "Ariza qoldirish",
    form_secure: "Ma'lumotlaringiz maxfiy saqlanadi",

    // Footer
    footer_desc: "Surxondaryo viloyatidagi eng yirik IT ta'lim markazi. Yoshlarni zamonaviy texnologiyalarga tayyorlaymiz.",
    footer_col_1: "Kurslar",
    footer_col_2: "Markaz",
    footer_col_3: "Ijtimoiy tarmoqlar",
    footer_rights: "© 2026 IT Center Surxondaryo. Barcha huquqlar himoyalangan.",
    footer_privacy: "Maxfiylik siyosati",
    footer_terms: "Foydalanish shartlari",
  },
  ru: {
    nav_home: "Главная",
    nav_courses: "Курсы",
    nav_mentors: "Менторы",
    nav_about: "О центре",
    nav_contact: "Контакты",
    cta_enroll: "Записаться на курс",
    lang_uz: "O'zbekcha",
    lang_ru: "Русский",
    lang_en: "English",

    hero_badge: "Прием на 2026 год открыт — Места ограничены",
    hero_title_1: "Изучай IT",
    hero_title_2: "профессионально",
    hero_title_3: "вместе с нами",
    hero_desc: "Образование по отраслевым стандартам. Практические проекты, сильные менторы и гарантированный результат.",
    hero_btn_courses: "Посмотреть курсы",
    stat_graduates: "Выпускников",
    stat_directions: "Направлений",
    stat_experience: "Лет опыта",
    stat_coworking: "Коворкинг",

    feat_1: "Интенсивное обучение",
    feat_2: "Сертификат",
    feat_3: "Небольшие группы",
    feat_4: "Гарантия результата",

    about_badge: "О центре",
    about_title: "Современное образование и коворкинг",
    about_desc: "Мы не просто учебный центр. IT Center — это экосистема, которая готовит молодежь к технологиям будущего.",
    about_li_1: "Обучение на основе реальных проектов",
    about_li_2: "Работа с Senior менторами",
    about_li_3: "Помощь с трудоустройством",
    about_li_4: "Коворкинг 24/7",
    about_more: "Читать подробнее",
    about_success: "Успешных выпускников",

    course_badge: "Направления обучения",
    course_title_1: "Чему мы учим",
    course_desc_1: "Самые востребованные, современные и высокооплачиваемые IT-профессии.",
    course_badge_2: "Курсы",
    course_title_2: "Наши Популярные Курсы",
    course_more: "Смотреть все",
    course_month: "мес",
    course_price: "сум/мес",
    course_desc_short: "От нуля до профи. Работа над реальными проектами.",

    mentor_badge: "Наша команда",
    mentor_title: "Сильные Менторы",
    mentor_desc: "Специалисты уровня Senior, каждый в своем направлении.",
    mentor_exp: "Опыт",
    mentor_students: "Студентов",
    mentor_profile: "Смотреть профиль",
    mentor_all: "Все менторы",

    testi_badge: "Отзывы",
    testi_title: "Результаты наших учеников",
    testi_desc: "Наш главный успех — это успех наших учеников.",

    map_badge: "Локация",
    map_title: "Наш Адрес",
    map_desc: "Наш центр расположен в центре города, в удобном месте.",

    contact_badge: "Связь",
    contact_title: "Сделайте первый шаг",
    contact_desc: "Зарегистрируйтесь прямо сейчас и начните изучать профессию будущего.",
    contact_box_title: "Свяжитесь с нами",
    contact_box_desc: "Есть вопросы? Напишите или позвоните нам.",
    contact_social: "Социальные сети",
    form_title: "Регистрация",
    form_name: "Ваше имя",
    form_phone: "Номер телефона",
    form_direction: "Направление",
    form_select: "Выберите...",
    form_submit: "Оставить заявку",
    form_secure: "Ваши данные конфиденциальны",

    footer_desc: "Крупнейший IT образовательный центр в Сурхандарье. Готовим молодежь к современным технологиям.",
    footer_col_1: "Курсы",
    footer_col_2: "Центр",
    footer_col_3: "Социальные сети",
    footer_rights: "© 2026 IT Center Surxondaryo. Все права защищены.",
    footer_privacy: "Политика конфиденциальности",
    footer_terms: "Условия использования",
  },
  en: {
    nav_home: "Home",
    nav_courses: "Courses",
    nav_mentors: "Mentors",
    nav_about: "About Us",
    nav_contact: "Contact",
    cta_enroll: "Enroll Now",
    lang_uz: "O'zbekcha",
    lang_ru: "Русский",
    lang_en: "English",

    hero_badge: "2026 Admissions Open — Limited Seats",
    hero_title_1: "Learn IT",
    hero_title_2: "professionally",
    hero_title_3: "with us",
    hero_desc: "Industry-standard education. Practical projects, strong mentors, and guaranteed results.",
    hero_btn_courses: "View Courses",
    stat_graduates: "Graduates",
    stat_directions: "Directions",
    stat_experience: "Years of Exp",
    stat_coworking: "Coworking",

    feat_1: "Intensive training",
    feat_2: "Certificate",
    feat_3: "Small groups",
    feat_4: "Guaranteed results",

    about_badge: "About Us",
    about_title: "Modern Education & Coworking",
    about_desc: "We are not just a training center. IT Center is an ecosystem that prepares youth for future technologies.",
    about_li_1: "Project-based learning",
    about_li_2: "Work with Senior mentors",
    about_li_3: "Job placement assistance",
    about_li_4: "24/7 coworking space",
    about_more: "Read more",
    about_success: "Successful graduates",

    course_badge: "Educational Directions",
    course_title_1: "What We Teach",
    course_desc_1: "The most in-demand, modern, and high-paying IT professions.",
    course_badge_2: "Courses",
    course_title_2: "Popular Courses",
    course_more: "View all",
    course_month: "mo",
    course_price: "uzs/mo",
    course_desc_short: "From zero to pro. Work on real projects.",

    mentor_badge: "Our Team",
    mentor_title: "Expert Mentors",
    mentor_desc: "Senior level specialists in their respective fields.",
    mentor_exp: "Experience",
    mentor_students: "Students",
    mentor_profile: "View Profile",
    mentor_all: "View all mentors",

    testi_badge: "Testimonials",
    testi_title: "Student Success Stories",
    testi_desc: "Our greatest achievement is the success of our students.",

    map_badge: "Location",
    map_title: "Our Address",
    map_desc: "Our center is located in the heart of the city, easily accessible.",

    contact_badge: "Contact",
    contact_title: "Take the first step",
    contact_desc: "Register now and start learning the profession of the future.",
    contact_box_title: "Get in touch",
    contact_box_desc: "Have questions? Write or call us.",
    contact_social: "Social Media",
    form_title: "Registration",
    form_name: "Your Name",
    form_phone: "Phone Number",
    form_direction: "Direction",
    form_select: "Select...",
    form_submit: "Submit Application",
    form_secure: "Your data is secure",

    footer_desc: "The largest IT educational center in Surkhandarya. Preparing youth for modern technologies.",
    footer_col_1: "Courses",
    footer_col_2: "Center",
    footer_col_3: "Socials",
    footer_rights: "© 2026 IT Center Surxondaryo. All rights reserved.",
    footer_privacy: "Privacy Policy",
    footer_terms: "Terms of Use",
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>('uz');
  const [mounted, setMounted] = useState(false);
  const [dynamicTranslations, setDynamicTranslations] = useState<Record<string, Record<Language, string>>>({});

  const refreshContent = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/content`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setDynamicTranslations(data);
      }
    } catch (error) {
      console.error('Failed to fetch dynamic content', error);
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('app_lang') as Language;
    if (saved && (saved === 'uz' || saved === 'ru' || saved === 'en')) {
      setLang(saved);
    }
    setMounted(true);
    refreshContent();
    const onFocus = () => refreshContent();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refreshContent]);

  const handleSetLang = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('app_lang', newLang);
  };

  const t = (key: string): string => {
    // Return dynamic translation if exists, otherwise fallback to static
    if (dynamicTranslations[key] && dynamicTranslations[key][lang]) {
      return dynamicTranslations[key][lang];
    }
    // @ts-ignore
    return translations[lang][key] || key;
  };

  if (!mounted) {
    return (
      <LanguageContext.Provider value={{ lang: 'uz', setLang: handleSetLang, refreshContent, t: (key) => {
        // @ts-ignore
        return translations['uz'][key] || key;
      }}}>
        <div className="invisible">{children}</div>
      </LanguageContext.Provider>
    );
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang: handleSetLang, refreshContent, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
