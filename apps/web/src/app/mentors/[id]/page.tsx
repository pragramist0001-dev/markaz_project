"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Users, Award, Briefcase, Code2, GraduationCap, Globe, Mail, Phone, CheckCircle2, Star, Loader2 } from "lucide-react";
import { useParams } from "next/navigation";
import { API_BASE_URL, resolveImageUrl } from "@/lib/api";

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z"/>
  </svg>
);
const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069Zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z"/>
  </svg>
);
const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0Zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635Z"/>
  </svg>
);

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

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="size-10 text-primary animate-spin" />
    </div>
  );

  if (!mentor) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold">Mentor topilmadi</h1>
      <Link href="/#mentors" className="text-primary underline">Bosh sahifaga qaytish</Link>
    </div>
  );

  // Parse JSON fields
  let skills: string[] = [];
  let courses: string[] = [];
  try { const p = JSON.parse(mentor.skills); skills = Array.isArray(p) ? p : []; } catch { skills = mentor.skills ? [mentor.skills] : []; }
  try { const p = JSON.parse(mentor.courses); courses = Array.isArray(p) ? p : []; } catch { courses = mentor.courses ? [mentor.courses] : []; }

  const ratingNum = parseFloat(mentor.rating) || 5;
  const hasSocials = mentor.github || mentor.instagram || mentor.telegram;

  return (
    <div className="min-h-screen pt-24 pb-20 bg-background relative overflow-hidden">
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px] -z-10 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-emerald-300/10 rounded-full blur-[120px] -z-10 pointer-events-none" />

      <div className="container max-w-5xl mx-auto px-4">
        <Link href="/#mentors" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-10 transition-colors group font-medium">
          <ArrowLeft className="size-4 group-hover:-translate-x-1 transition-transform" />
          Mentorlar ro'yxatiga qaytish
        </Link>

        {/* HERO CARD */}
        <div className="relative rounded-3xl overflow-hidden border border-primary/20 shadow-2xl mb-8 bg-gradient-to-br from-primary/5 via-background to-emerald-50/30">
          <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-60 h-60 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row gap-10 items-center md:items-start">
            {/* Avatar */}
            <div className="shrink-0 flex flex-col items-center gap-5">
              <div className="relative">
                <div className="absolute -inset-1.5 bg-gradient-to-br from-primary to-emerald-400 rounded-2xl blur-sm opacity-40" />
                <div className="relative size-48 md:size-56 rounded-2xl overflow-hidden shadow-xl border-2 border-primary/20">
                  {mentor.image ? (
                    <img src={resolveImageUrl(mentor.image)} alt={mentor.name} className="w-full h-full object-cover object-top" />
                  ) : (
                    <div className={`w-full h-full bg-gradient-to-br ${mentor.colorGradient} flex items-center justify-center`}>
                      <span className="text-white font-black text-7xl">{mentor.name[0]}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-1.5 bg-yellow-50 border border-yellow-200 px-3 py-1.5 rounded-full">
                {[1,2,3,4,5].map(s => <Star key={s} className={`size-4 ${s <= Math.round(ratingNum) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />)}
                <span className="text-sm font-bold text-yellow-700 ml-1">{mentor.rating}</span>
              </div>

              {/* Socials */}
              {hasSocials && (
                <div className="flex gap-3">
                  {mentor.github && <a href={mentor.github} target="_blank" rel="noopener noreferrer" className="size-11 rounded-xl bg-background border border-border/60 flex items-center justify-center hover:bg-gray-900 hover:text-white transition-all shadow-sm"><GithubIcon /></a>}
                  {mentor.instagram && <a href={mentor.instagram} target="_blank" rel="noopener noreferrer" className="size-11 rounded-xl bg-background border border-border/60 flex items-center justify-center hover:bg-gradient-to-br hover:from-purple-500 hover:to-pink-500 hover:text-white hover:border-transparent transition-all shadow-sm"><InstagramIcon /></a>}
                  {mentor.telegram && <a href={mentor.telegram} target="_blank" rel="noopener noreferrer" className="size-11 rounded-xl bg-background border border-border/60 flex items-center justify-center hover:bg-sky-500 hover:text-white hover:border-sky-500 transition-all shadow-sm"><TelegramIcon /></a>}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center rounded-full bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary mb-4 border border-primary/20">
                <Award className="size-4 mr-2" /> {mentor.tag}
              </div>
              <h1 className="text-5xl md:text-6xl font-extrabold mb-2 tracking-tight">{mentor.name}</h1>
              <p className="text-primary font-semibold text-xl mb-8">{mentor.role}</p>

              {/* Stats */}
              <div className="flex flex-wrap gap-4 justify-center md:justify-start mb-8">
                {[
                  { label: "Tajriba", value: mentor.experience },
                  { label: "O'quvchi", value: mentor.students },
                  { label: "Ko'nikma", value: `${skills.length} ta` },
                ].map(stat => (
                  <div key={stat.label} className="bg-background/80 backdrop-blur-sm border border-border/50 rounded-2xl px-6 py-4 text-center shadow-sm">
                    <div className="text-3xl font-extrabold text-primary">{stat.value}</div>
                    <div className="text-sm text-muted-foreground font-medium mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Contact */}
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                {mentor.email && (
                  <a href={`mailto:${mentor.email}`} className="inline-flex items-center gap-2 bg-secondary hover:bg-primary hover:text-primary-foreground px-4 py-2.5 rounded-full text-sm font-semibold transition-all border border-border/50">
                    <Mail className="size-4" /> Email
                  </a>
                )}
                {mentor.telegram && (
                  <a href={mentor.telegram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-secondary hover:bg-sky-500 hover:text-white px-4 py-2.5 rounded-full text-sm font-semibold transition-all border border-border/50">
                    <Globe className="size-4" /> Telegram
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ABOUT + SKILLS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {mentor.fullDesc && (
            <div className="rounded-3xl border border-border/50 bg-background p-8 shadow-sm hover:border-primary/30 transition-colors">
              <h2 className="text-2xl font-bold mb-5 flex items-center gap-3">
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0"><Briefcase className="size-5" /></div>
                Men haqimda
              </h2>
              <p className="text-muted-foreground leading-relaxed">{mentor.fullDesc}</p>
            </div>
          )}

          {skills.length > 0 && (
            <div className="rounded-3xl border border-border/50 bg-background p-8 shadow-sm hover:border-primary/30 transition-colors">
              <h2 className="text-2xl font-bold mb-5 flex items-center gap-3">
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0"><Code2 className="size-5" /></div>
                Texnik ko'nikmalar
              </h2>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill: string) => (
                  <span key={skill} className="bg-primary/8 text-primary px-3 py-1.5 rounded-full text-sm font-semibold border border-primary/20 hover:bg-primary hover:text-primary-foreground transition-colors cursor-default">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* COURSES */}
        {courses.length > 0 && (
          <div className="rounded-3xl border border-border/50 bg-background p-8 shadow-sm mb-8 hover:border-primary/30 transition-colors">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0"><GraduationCap className="size-5" /></div>
              O'tadigan kurslarim
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {courses.map((c: string) => (
                <div key={c} className="bg-primary/5 border border-primary/10 rounded-2xl p-5 flex items-center gap-3 hover:border-primary/30 transition-colors">
                  <CheckCircle2 className="size-5 text-primary shrink-0" />
                  <span className="font-semibold">{c}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="relative rounded-3xl bg-gradient-to-r from-primary to-emerald-500 p-10 text-primary-foreground text-center shadow-2xl overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_80%_20%,white,transparent)]" />
          <h2 className="relative text-3xl md:text-4xl font-extrabold mb-3">{mentor.name} bilan o'rganishni boshlang!</h2>
          <p className="relative text-primary-foreground/80 mb-8 text-lg">Bugun ro'yxatdan o'ting va birinchi dars uchun joy band qiling.</p>
          <Link href="/#contact-form" className="relative inline-flex items-center gap-2 bg-white text-primary font-bold px-10 py-4 rounded-full hover:shadow-2xl hover:scale-105 transition-all text-lg">
            Kursga yozilish →
          </Link>
        </div>
      </div>
    </div>
  );
}
