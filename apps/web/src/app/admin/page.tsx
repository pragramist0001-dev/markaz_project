"use client";

import React from "react";
import { BookOpen, Users, Type, Settings, Star, UserPlus } from "lucide-react";
import Link from "next/link";

export default function AdminDashboard() {
  const sections = [
    {
      label: "Sozlamalar & Rasmlar",
      desc: "Hero slideshow rasmlari, telefon, manzil, statistikalar",
      icon: Settings,
      href: "/admin/settings",
      color: "text-orange-600",
      bg: "bg-orange-100",
    },
    {
      label: "Mijozlar (Leads)",
      desc: "Saytdan kelgan yangi mijozlar ro'yxatini ko'ring",
      icon: UserPlus,
      href: "/admin/leads",
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      label: "Matnlar",
      desc: "Barcha sahifa matnlarini 3 tilda tahrirlang",
      icon: Type,
      href: "/admin/content",
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      label: "Kurslar",
      desc: "Yangi kurslar qo'shish, narx va davomiylikni o'zgartirish",
      icon: BookOpen,
      href: "/admin/courses",
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      label: "Mentorlar",
      desc: "Rasm, bio, ko'nikmalar, ijtimoiy tarmoqlar",
      icon: Users,
      href: "/admin/mentors",
      color: "text-purple-600",
      bg: "bg-purple-100",
    },
    {
      label: "O'quvchilar Natijalari",
      desc: "O'quvchilar va bitiruvchilar yutuqlarini boshqaring",
      icon: Star,
      href: "/admin/testimonials",
      color: "text-yellow-600",
      bg: "bg-yellow-100",
    },
  ];

  return (
    <div>
      <div className="mb-10">
        <h1 className="text-3xl font-black text-gray-900">Boshqaruv Paneli</h1>
        <p className="text-gray-500 mt-2 text-lg">
          Quyidagi bo'limlardan kerakligini tanlang va saytni o'zgartiring.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {sections.map((s, i) => (
          <Link
            href={s.href}
            key={i}
            className="bg-white p-7 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all group"
          >
            <div className="flex items-center gap-5">
              <div className={`size-16 rounded-2xl ${s.bg} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                <s.icon className={`size-8 ${s.color}`} />
              </div>
              <div>
                <p className="text-xl font-black text-gray-900 group-hover:text-primary transition-colors">
                  {s.label}
                </p>
                <p className="text-sm text-gray-500 mt-0.5">{s.desc}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-10 bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20 rounded-2xl p-6">
        <h2 className="text-lg font-black text-gray-900 mb-3">💡 Qo'llanma — Saytni to'liq boshqarish</h2>
        <ul className="space-y-2 text-sm text-gray-700">
          <li>🖼️ <strong>Sozlamalar</strong> — Hero slideshow uchun 3 ta rasm yuklang, telefon/manzilni o'zgartiring</li>
          <li>📝 <strong>Matnlar</strong> — Hero sarlavha, "Markaz haqida" matni va boshqa barcha textlarni tahrirlang</li>
          <li>📚 <strong>Kurslar</strong> — Yangi kurs qo'shing yoki mavjudlarini o'zgartiring</li>
          <li>👨‍💻 <strong>Mentorlar</strong> — Rasm yuklang, bio, ko'nikmalar, GitHub/Instagram/Telegram linklar</li>
          <li>⭐ <strong>Natijalar</strong> — O'quvchi yutuqlari va natijalarini qo'shing</li>
        </ul>
      </div>
    </div>
  );
}
