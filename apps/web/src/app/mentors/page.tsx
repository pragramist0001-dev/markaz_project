"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Loader2, Users } from "lucide-react";
import { useSiteData } from "@/context/SiteContext";
import { MentorPortrait } from "@/components/MentorPortrait";

function parseSkills(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean);
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String).filter(Boolean) : [];
  } catch {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
}

export default function MentorsPage() {
  const { mentors, loading } = useSiteData();
  const [selectedTag, setSelectedTag] = useState("Barçasi");

  const tags = useMemo(() => {
    const set = Array.from(
      new Set(mentors.map((m) => String(m.tag || "").trim()).filter(Boolean))
    );
    return ["Barçasi", ...set];
  }, [mentors]);

  const filteredMentors = useMemo(() => {
    if (selectedTag === "Barçasi") return mentors;
    return mentors.filter((m) => String(m.tag || "").trim() === selectedTag);
  }, [mentors, selectedTag]);

  return (
    <main className="min-h-screen pt-10 pb-20">
      <div className="container max-w-7xl mx-auto px-4 lg:px-8">
        <div
          className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-10 border-b border-border"
          data-aos="fade-up"
        >
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-5 transition-colors group font-semibold"
            >
              <ArrowLeft className="size-4 group-hover:-translate-x-1 transition-transform" />
              Boş sahifaga qaytiş
            </Link>

            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary mb-2">
              <span className="size-1.5 rounded-full bg-primary" />
              Jamoamiz va Ustozlar
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground">
              Amaliyotçi Mentorlar
            </h1>
            <p className="text-muted-foreground text-base mt-3 max-w-2xl leading-relaxed">
              Real tijoriy loyihalar yaratgan va öquvçilarni birinçi işigacha yetaklab boradigan tajribali mutaxassislar.
            </p>
          </div>

          {!loading && mentors.length > 0 && (
            <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-border bg-card text-sm font-semibold text-foreground shrink-0">
              <Users className="size-4 text-primary" />
              <span>{mentors.length} nafar mentor</span>
            </div>
          )}
        </div>

        {tags.length > 2 && (
          <div className="flex flex-wrap gap-2 mb-8" data-aos="fade-up" data-aos-delay="60">
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  selectedTag === tag
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="size-9 text-primary animate-spin" />
          </div>
        ) : filteredMentors.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredMentors.map((mentor, i) => {
              const skills = parseSkills(mentor.skills).slice(0, 3);
              return (
                <Link
                  href={`/mentors/${mentor.id}`}
                  key={mentor.id || i}
                  data-aos="fade-up"
                  data-aos-delay={Math.min(i * 60, 240)}
                  className="group flex flex-col bg-card rounded-2xl overflow-hidden border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300"
                >
                  <div className="relative aspect-[4/4] overflow-hidden bg-secondary border-b border-border/60">
                    <MentorPortrait
                      name={mentor.name}
                      role={mentor.role}
                      image={mentor.image}
                      className="group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    {mentor.tag && (
                      <span className="absolute top-3 left-3 bg-background/90 backdrop-blur-sm border border-border/80 text-foreground text-[11px] font-bold px-2.5 py-1 rounded-md shadow-xs">
                        {mentor.tag}
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="text-xs font-bold uppercase tracking-wider text-primary mb-1">
                      {mentor.role}
                    </div>
                    <h2 className="font-black text-xl text-foreground mb-2 group-hover:text-primary transition-colors">
                      {mentor.name}
                    </h2>

                    {mentor.fullDesc && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4 leading-relaxed">
                        {mentor.fullDesc}
                      </p>
                    )}

                    {skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4 mt-auto">
                        {skills.map((skill) => (
                          <span
                            key={skill}
                            className="bg-secondary text-secondary-foreground text-[11px] font-semibold px-2.5 py-0.5 rounded-md"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="pt-3.5 mt-auto border-t border-border/70 flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-3">
                        <span>
                          Tajriba:{" "}
                          <strong className="text-foreground">{mentor.experience}</strong>
                        </span>
                        <span>
                          Öquvçi:{" "}
                          <strong className="text-foreground">{mentor.students}</strong>
                        </span>
                      </div>
                      <ArrowRight className="size-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20 bg-card rounded-2xl border border-border" data-aos="fade-up">
            <h3 className="text-xl font-bold mb-2">Mentorlar topilmadi</h3>
            <p className="text-muted-foreground text-sm mb-5">
              Tanlangan yönaliş böyiça hozirça mentor kiritilmagan.
            </p>
            {selectedTag !== "Barçasi" && (
              <button
                type="button"
                onClick={() => setSelectedTag("Barçasi")}
                className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold"
              >
                Barça mentorlarni körsatiş
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
