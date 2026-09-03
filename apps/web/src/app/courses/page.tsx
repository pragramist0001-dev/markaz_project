"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Clock, Users, Monitor, Layout, Server, Smartphone, ChevronRight, Code, BookOpen, Globe, Loader2 } from 'lucide-react';

const IconMap: Record<string, any> = { Monitor, Layout, Server, Smartphone, Code, BookOpen, Globe, Users };

const FALLBACK_COURSES = [
  { id: "f1", name: "Full-Stack Dasturlash", category: "Dasturlash", duration: "8 oy", price: "1 200 000", iconName: "Monitor", color: "#76C043", students: "180+", description: "Noldan boshlab professional darajagacha o'rganing.", isNewCourse: false, isNewGroup: true },
  { id: "f2", name: "Frontend React/Next.js", category: "Dasturlash", duration: "6 oy", price: "900 000", iconName: "Layout", color: "#4CAF50", students: "140+", description: "Zamonaviy frontend texnologiyalarini o'rganish.", isNewCourse: false, isNewGroup: false },
  { id: "f3", name: "Backend Node.js", category: "Dasturlash", duration: "6 oy", price: "900 000", iconName: "Server", color: "#2E7D32", students: "120+", description: "Server tomonlama dasturlash va API yaratish.", isNewCourse: false, isNewGroup: true },
  { id: "f4", name: "Mobile Flutter", category: "Mobil", duration: "7 oy", price: "1 000 000", iconName: "Smartphone", color: "#388E3C", students: "90+", description: "iOS va Android ilovalarini bitta kod bilan yaratish.", isNewCourse: false, isNewGroup: false },
  { id: "f5", name: "Python / Data Science", category: "Data", duration: "7 oy", price: "1 100 000", iconName: "Code", color: "#2196F3", students: "60+", description: "Ma'lumotlar tahlili va sun'iy intellekt asoslari.", isNewCourse: true, isNewGroup: false },
  { id: "f6", name: "UI/UX Design", category: "Dizayn", duration: "5 oy", price: "800 000", iconName: "Layout", color: "#9C27B0", students: "110+", description: "Figma bilan zamonaviy interfeys dizayni.", isNewCourse: true, isNewGroup: true },
  { id: "f7", name: "Kompyuter Savodxonligi", category: "Boshqa", duration: "2 oy", price: "500 000", iconName: "Monitor", color: "#FF6F00", students: "250+", description: "Kompyuter va internetdan to'g'ri foydalanish.", isNewCourse: false, isNewGroup: true },
  { id: "f8", name: "Ingliz Tili", category: "Tillar", duration: "6 oy", price: "600 000", iconName: "Globe", color: "#F44336", students: "300+", description: "IT sohasida ingliz tilini tez o'rganish.", isNewCourse: true, isNewGroup: true },
];

const CATEGORIES = ["Barchasi", "Dasturlash", "Mobil", "Data", "Dizayn", "Tillar", "Boshqa"];

export default function CoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('Barchasi');
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  useEffect(() => {
    fetch(`${baseUrl}/api/courses`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        setCourses(data && data.length > 0 ? data : FALLBACK_COURSES);
        setLoading(false);
      })
      .catch(() => { setCourses(FALLBACK_COURSES); setLoading(false); });
  }, [baseUrl]);

  const filtered = courses.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCat = activeFilter === "Barchasi" || c.category === activeFilter;
    return matchSearch && matchCat;
  });

  return (
    <main className="flex-1 py-12 bg-secondary/20 min-h-screen">
      <div className="container mx-auto px-4 md:px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight mb-2">Barcha Kurslar</h1>
            <p className="text-muted-foreground">O'zingizga mos yo'nalishni tanlang va o'rganishni boshlang</p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Qidirish..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-primary/20 bg-background/80 focus:outline-none focus:ring-2 focus:ring-primary/50 shadow-sm transition-all"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2 mb-10">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setActiveFilter(cat)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${activeFilter === cat ? 'bg-primary text-white shadow-md shadow-primary/30' : 'bg-background border border-border/50 text-muted-foreground hover:border-primary/40 hover:text-foreground'}`}>
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="size-10 text-primary animate-spin" /></div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((course, i) => {
              const Icon = IconMap[course.iconName] || Monitor;
              const courseId = course.id;
              return (
                <Link href={`/courses/${courseId}`} key={i}
                  className="group bg-background border border-border rounded-2xl overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 block relative">

                  {/* Badge */}
                  {course.isNewCourse && (
                    <div className="absolute top-4 right-4 bg-red-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase z-10 shadow-sm">Yangi Kurs</div>
                  )}
                  {!course.isNewCourse && course.isNewGroup && (
                    <div className="absolute top-4 right-4 bg-blue-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase z-10 shadow-sm">Yangi Guruh</div>
                  )}

                  {/* Course image */}
                  {course.image ? (
                    <div className="h-44 overflow-hidden">
                      <img src={course.image} alt={course.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="h-1.5 w-full" style={{ backgroundColor: course.color }} />
                    </div>
                  ) : (
                    <div className="h-1.5 w-full" style={{ backgroundColor: course.color }} />
                  )}

                  <div className="p-6">
                    <div className="size-12 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: course.color + "18" }}>
                      <Icon className="size-6" style={{ color: course.color }} />
                    </div>

                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-bold text-xl group-hover:text-primary transition-colors leading-snug">{course.name}</h3>
                    </div>
                    <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full mb-3 inline-block">{course.category}</span>
                    <p className="text-muted-foreground text-sm mb-5 line-clamp-2">{course.description || "Noldan boshlab professional darajagacha o'rganing."}</p>

                    <div className="flex items-center justify-between text-sm mb-5">
                      <div className="flex items-center gap-1.5 text-muted-foreground font-medium">
                        <Clock className="size-4 text-primary/70" /> {course.duration}
                      </div>
                      <div className="flex items-center gap-1.5 text-muted-foreground font-medium">
                        <Users className="size-4 text-primary/70" /> {course.students}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-border">
                      <div>
                        <div className="text-xs text-muted-foreground mb-0.5">Narx (oyiga)</div>
                        <div className="font-black text-foreground text-lg">{course.price} <span className="text-xs font-normal text-muted-foreground">so'm</span></div>
                      </div>
                      <div className="size-10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-all"
                        style={{ backgroundColor: course.color + "18", color: course.color }}>
                        <ChevronRight className="size-5" />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20 bg-background rounded-3xl border border-border/50">
            <h3 className="text-2xl font-bold mb-2">Hech narsa topilmadi</h3>
            <p className="text-muted-foreground mb-6">Boshqa so'z bilan qidirib ko'ring yoki filterni tozalang.</p>
            <button onClick={() => { setSearchQuery(''); setActiveFilter('Barchasi'); }}
              className="px-6 py-2.5 bg-primary text-white rounded-full font-semibold hover:bg-primary/90 transition-all">
              Filterni tozalash
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
