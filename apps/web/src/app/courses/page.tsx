"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Clock,
  Users,
  Monitor,
  Layout,
  Server,
  Smartphone,
  ChevronRight,
  Code,
  BookOpen,
  Globe,
  Loader2,
} from "lucide-react";
import { useSiteData } from "@/context/SiteContext";
import { resolveImageUrl } from "@/lib/api";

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

const FALLBACK_COURSES = [
  { id: "f1", name: "Full-Stack Dasturlaş", category: "Dasturlaş", format: "Offline / Online", duration: "8 oy", price: "1 200 000", iconName: "Monitor", color: "#009B96", students: "180+", description: "Noldan boşlab professional darajagaça örganing.", isNewCourse: false, isNewGroup: true },
  { id: "f2", name: "Frontend React/Next.js", category: "Dasturlaş", format: "Offline / Online", duration: "6 oy", price: "900 000", iconName: "Layout", color: "#0F52BA", students: "140+", description: "Zamonaviy frontend texnologiyalarini örganiş.", isNewCourse: false, isNewGroup: false },
  { id: "f3", name: "Backend Node.js", category: "Dasturlaş", format: "Offline / Online", duration: "6 oy", price: "900 000", iconName: "Server", color: "#082567", students: "120+", description: "Server tomonlama dasturlaş va API yaratiş.", isNewCourse: false, isNewGroup: true },
  { id: "f4", name: "Mobile Flutter", category: "Mobil", format: "Offline / Online", duration: "7 oy", price: "1 000 000", iconName: "Smartphone", color: "#00B8AD", students: "90+", description: "iOS va Android ilovalarini bitta kod bilan yaratiş.", isNewCourse: false, isNewGroup: false },
];

export default function CoursesPage() {
  const { courses: dbCourses, loading } = useSiteData();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("Barçasi");
  const [formatFilter, setFormatFilter] = useState<"Hammasi" | "Offline" | "Online">("Hammasi");

  const courses = dbCourses.length > 0 ? dbCourses : FALLBACK_COURSES;

  const categories = useMemo(() => {
    const cats = Array.from(new Set(courses.map((c) => c.category).filter(Boolean)));
    return ["Barçasi", ...cats];
  }, [courses]);

  const filtered = courses.filter((c) => {
    const matchSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCat = activeFilter === "Barçasi" || c.category === activeFilter;
    const fmt = (c.format || "Offline / Online").toLowerCase();
    const matchFmt = formatFilter === "Hammasi" || fmt.includes(formatFilter.toLowerCase());
    return matchSearch && matchCat && matchFmt;
  });

  return (
    <main className="flex-1 py-12 bg-secondary/20 min-h-screen">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Header */}
        <div
          className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-8 gap-5"
          data-aos="fade-up"
        >
          <div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-2">
              Barça Kurslar
            </h1>
            <p className="text-muted-foreground text-base">
              Offline (markazda) va Online (masofaviy) formatdagi öquv dasturlarimiz
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <div className="inline-flex items-center bg-card p-1 rounded-xl border border-border self-start">
              {(["Hammasi", "Offline", "Online"] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormatFilter(fmt)}
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                    formatFilter === fmt
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Kurs nomini qidiring..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary/30 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2 mb-9" data-aos="fade-up" data-aos-delay="60">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveFilter(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                activeFilter === cat
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="size-10 text-primary animate-spin" />
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((course, i) => {
              const Icon = IconMap[course.iconName] || Monitor;
              const courseImg = resolveImageUrl(course.image);
              return (
                <Link
                  href={`/courses/${course.id}`}
                  key={course.id || i}
                  data-aos="fade-up"
                  data-aos-delay={Math.min(i * 60, 240)}
                  className="group bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 hover:shadow-md transition-all flex flex-col relative"
                >
                  {courseImg ? (
                    <div className="h-44 overflow-hidden relative bg-secondary">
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

                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="size-10 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: (course.color || "#009B96") + "18" }}
                        >
                          <Icon className="size-5" style={{ color: course.color || "#009B96" }} />
                        </div>
                        <span className="text-xs font-semibold text-muted-foreground">
                          {course.category}
                        </span>
                      </div>

                      <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-md">
                        {course.format || "Offline / Online"}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-xl mb-2 group-hover:text-primary transition-colors leading-snug">
                      {course.name}
                    </h3>
                    <p className="text-muted-foreground text-sm mb-5 line-clamp-2 flex-1">
                      {course.description || "Noldan boşlab professional darajagaça örganing."}
                    </p>

                    <div className="flex items-center justify-between text-xs font-medium text-muted-foreground mb-4 pt-3 border-t border-border/60">
                      <span className="flex items-center gap-1.5">
                        <Clock className="size-3.5" /> {course.duration}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="size-3.5" /> {course.students}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-black text-foreground text-lg">
                          {course.price}{" "}
                          <span className="text-xs font-normal text-muted-foreground">söm/oy</span>
                        </div>
                      </div>
                      <ChevronRight className="size-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 bg-card rounded-2xl border border-border">
            <h3 className="text-xl font-bold mb-2">Heç narsa topilmadi</h3>
            <p className="text-muted-foreground mb-5 text-sm">
              Boşqa söz bilan qidirib köring yoki filterni tozalang.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setActiveFilter("Barçasi");
                setFormatFilter("Hammasi");
              }}
              className="px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:bg-primary/90 transition-colors"
            >
              Filterni tozalaş
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
