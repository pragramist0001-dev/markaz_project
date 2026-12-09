"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Code2,
  GraduationCap,
  Loader2,
  Mail,
  Star,
} from "lucide-react";
import { useParams } from "next/navigation";
import { API_BASE_URL } from "@/lib/api";
import { MentorPortrait } from "@/components/MentorPortrait";

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4.5" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
  </svg>
);

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4.5" fill="currentColor" aria-hidden="true">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069Zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
  </svg>
);

const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4.5" fill="currentColor" aria-hidden="true">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0Zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635Z" />
  </svg>
);

function parseJsonArray(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean);
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const p = JSON.parse(raw);
    return Array.isArray(p) ? p.map(String).filter(Boolean) : [];
  } catch {
    return [raw];
  }
}

function normalizeSocialUrl(raw: unknown, prefix: string): string | null {
  if (typeof raw !== "string") return null;
  const v = raw.trim();
  if (!v) return null;
  const lower = v.toLowerCase();
  if (lower.startsWith("javascript:") || lower.startsWith("data:") || lower.startsWith("vbscript:")) {
    return null;
  }
  if (/^https?:\/\//i.test(v)) return v;
  if (v.startsWith("@")) return `${prefix}${v.slice(1)}`;
  if (/^(t\.me|telegram\.me|instagram\.com|github\.com)\//i.test(v)) return `https://${v}`;
  return `${prefix}${v}`;
}

export default function MentorProfilePage() {
  const params = useParams();
  const id = params?.id as string;
  const [mentor, setMentor] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetch(`${API_BASE_URL}/api/mentors/${id}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setMentor(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="size-9 text-primary animate-spin" />
      </div>
    );
  }

  if (!mentor) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4">
        <h1 className="text-2xl sm:text-3xl font-black">Mentor topilmadi</h1>
        <Link
          href="/mentors"
          className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold"
        >
          Mentorlar röyxatiga qaytiş
        </Link>
      </div>
    );
  }

  const skills = parseJsonArray(mentor.skills);
  const courses = parseJsonArray(mentor.courses);
  const ratingNum = parseFloat(mentor.rating) || 5;
  const githubUrl = normalizeSocialUrl(mentor.github, "https://github.com/");
  const instagramUrl = normalizeSocialUrl(mentor.instagram, "https://instagram.com/");
  const telegramUrl = normalizeSocialUrl(mentor.telegram, "https://t.me/");
  const emailAddress =
    typeof mentor.email === "string" && mentor.email.includes("@")
      ? mentor.email.trim()
      : null;
  const hasSocials = githubUrl || instagramUrl || telegramUrl || emailAddress;

  return (
    <main className="min-h-screen pt-10 pb-20">
      <div className="container max-w-6xl mx-auto px-4 lg:px-8">
        <div className="mb-8" data-aos="fade-up">
          <Link
            href="/mentors"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group font-semibold"
          >
            <ArrowLeft className="size-4 group-hover:-translate-x-1 transition-transform" />
            Mentorlar röyxatiga qaytiş
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT PROFILE COLUMN */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24" data-aos="fade-up">
            <div className="rounded-2xl overflow-hidden border border-border bg-card shadow-sm aspect-[4/4.2]">
              <MentorPortrait
                name={mentor.name}
                role={mentor.role}
                image={mentor.image}
                size="hero"
              />
            </div>

            <div className="bg-card border border-border rounded-2xl p-6 space-y-5 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-border/70">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Reyting
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`size-4 ${
                        s <= Math.round(ratingNum)
                          ? "text-amber-400 fill-amber-400"
                          : "text-muted-foreground/30"
                      }`}
                    />
                  ))}
                  <span className="text-sm font-black text-foreground ml-1">
                    {mentor.rating || "5.0"}
                  </span>
                </div>
              </div>

              <div className="divide-y divide-border/70 text-sm">
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-muted-foreground">Tajriba</span>
                  <span className="font-bold text-foreground">{mentor.experience}</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-muted-foreground">Öquvçilar</span>
                  <span className="font-bold text-foreground">{mentor.students}</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-muted-foreground">Texnik könikma</span>
                  <span className="font-bold text-foreground">{skills.length} ta</span>
                </div>
              </div>

              {hasSocials && (
                <div className="pt-2 border-t border-border/70">
                  <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                    Aloqa va tarmoqlar
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {githubUrl && (
                      <a
                        href={githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="GitHub"
                        className="size-10 rounded-xl bg-secondary/70 border border-border flex items-center justify-center text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
                      >
                        <GithubIcon />
                      </a>
                    )}
                    {instagramUrl && (
                      <a
                        href={instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Instagram"
                        className="size-10 rounded-xl bg-secondary/70 border border-border flex items-center justify-center text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
                      >
                        <InstagramIcon />
                      </a>
                    )}
                    {telegramUrl && (
                      <a
                        href={telegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Telegram"
                        className="size-10 rounded-xl bg-secondary/70 border border-border flex items-center justify-center text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
                      >
                        <TelegramIcon />
                      </a>
                    )}
                    {emailAddress && (
                      <a
                        href={`mailto:${emailAddress}`}
                        aria-label="Email"
                        className="size-10 rounded-xl bg-secondary/70 border border-border flex items-center justify-center text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
                      >
                        <Mail className="size-4.5" />
                      </a>
                    )}
                  </div>
                </div>
              )}

              <Link
                href="/#contact-form"
                className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
              >
                Kursga yoziliş <ArrowRight className="size-4" />
              </Link>
            </div>
          </aside>

          {/* RIGHT MAIN DOSSIER */}
          <div className="lg:col-span-8 space-y-6">
            <section
              className="bg-card border border-border rounded-2xl p-7 sm:p-9 shadow-sm"
              data-aos="fade-up"
              data-aos-delay="80"
            >
              {mentor.tag && (
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-1 text-xs font-bold text-foreground mb-4 border border-border">
                  <Award className="size-3.5 text-primary" />
                  {mentor.tag}
                </div>
              )}
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground mb-2">
                {mentor.name}
              </h1>
              <p className="text-primary font-bold text-lg sm:text-xl">
                {mentor.role}
              </p>

              {mentor.fullDesc && (
                <div className="mt-7 pt-7 border-t border-border/70">
                  <h2 className="text-base font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                    <Briefcase className="size-4 text-primary" />
                    Tajriba va yondaşuv
                  </h2>
                  <p className="text-foreground/90 text-base leading-relaxed whitespace-pre-line">
                    {mentor.fullDesc}
                  </p>
                </div>
              )}
            </section>

            {skills.length > 0 && (
              <section
                className="bg-card border border-border rounded-2xl p-7 sm:p-8 shadow-sm"
                data-aos="fade-up"
                data-aos-delay="140"
              >
                <h2 className="text-lg font-black text-foreground mb-4 flex items-center gap-2.5">
                  <Code2 className="size-5 text-primary" />
                  Texnik stek va könikmalar
                </h2>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="bg-secondary/70 border border-border text-foreground px-3.5 py-1.5 rounded-lg text-sm font-semibold hover:border-primary/50 transition-colors"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {courses.length > 0 && (
              <section
                className="bg-card border border-border rounded-2xl p-7 sm:p-8 shadow-sm"
                data-aos="fade-up"
                data-aos-delay="180"
              >
                <h2 className="text-lg font-black text-foreground mb-4 flex items-center gap-2.5">
                  <GraduationCap className="size-5 text-primary" />
                  Olib boradigan kurslar
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {courses.map((courseName) => (
                    <Link
                      href="/courses"
                      key={courseName}
                      className="group bg-secondary/40 border border-border rounded-xl p-4 flex items-center justify-between gap-3 hover:border-primary/50 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <CheckCircle2 className="size-4.5 text-primary shrink-0" />
                        <span className="font-bold text-sm text-foreground truncate">
                          {courseName}
                        </span>
                      </div>
                      <ArrowRight className="size-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <section
              className="bg-slate-900 dark:bg-card border border-border rounded-2xl p-7 sm:p-9 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
              data-aos="fade-up"
              data-aos-delay="220"
            >
              <div>
                <h2 className="text-2xl font-black mb-1.5 text-white">
                  {mentor.name} bilan darslarni boşlang
                </h2>
                <p className="text-slate-300 text-sm sm:text-base">
                  Bepul maslahat oling va özingizga mos guruhga yoziling.
                </p>
              </div>
              <Link
                href="/#contact-form"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-6 py-3 rounded-xl hover:bg-primary/90 transition-colors text-sm shrink-0"
              >
                Röyxatdan ötiş <ArrowRight className="size-4" />
              </Link>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
