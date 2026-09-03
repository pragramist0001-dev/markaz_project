"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Award, Users, Phone, Mail, Loader2 } from "lucide-react";

export default function MentorsPage() {
  const [mentors, setMentors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => {
    fetch(`${baseUrl}/api/mentors`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data && data.length > 0) {
          setMentors(data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [baseUrl]);

  return (
    <div className="min-h-screen pt-24 pb-20 bg-background relative overflow-hidden">
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px] -z-10 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-emerald-300/10 rounded-full blur-[120px] -z-10 pointer-events-none" />

      <div className="container max-w-7xl mx-auto px-4">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-10 transition-colors group font-medium">
          <ArrowLeft className="size-4 group-hover:-translate-x-1 transition-transform" />
          Bosh sahifaga qaytish
        </Link>

        <div className="text-center mb-16">
          <div className="inline-flex items-center rounded-full bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary mb-4">Jamoamiz</div>
          <h1 className="text-4xl md:text-6xl font-extrabold mb-4">Barcha Mentorlar</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Har biri o&apos;z yo&apos;nalishida Senior darajasiga yetgan, xalqaro loyihalarda ishlagan mutaxassislar.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="size-10 text-primary animate-spin" /></div>
        ) : mentors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {mentors.map((mentor, i) => (
              <Link
                href={`/mentors/${mentor.id}`}
                key={i}
                className="group block bg-background rounded-3xl overflow-hidden border border-border/50 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-primary/30 transition-all duration-400"
              >
                <div className="relative h-64 overflow-hidden">
                  {mentor.image ? (
                    <img src={mentor.image} alt={mentor.name} className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700" />
                  ) : (
                    <div className={`w-full h-full bg-gradient-to-br ${mentor.colorGradient} flex flex-col items-center justify-center gap-3`}>
                      <div className="size-20 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm shadow-sm">
                        <span className="text-white font-black text-5xl">{mentor.name[0]}</span>
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-colors" />
                  <div className="absolute top-3 left-3 bg-primary text-primary-foreground text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                    {mentor.tag}
                  </div>
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-background/80 backdrop-blur-sm px-2 py-1 rounded-full text-[10px] font-semibold text-emerald-600 shadow-sm">
                    <span className="size-2 bg-emerald-500 rounded-full animate-pulse"></span> Faol
                  </div>
                </div>
                <div className="p-5 text-center">
                  <h3 className="font-extrabold text-xl mb-0.5 group-hover:text-primary transition-colors">{mentor.name}</h3>
                  <p className="text-primary text-sm font-semibold mb-3 flex items-center justify-center gap-1">
                    <Award className="size-3.5 shrink-0" /> {mentor.role}
                  </p>
                  
                  <div className="flex gap-2 mb-4">
                    <div className="flex-1 bg-primary/5 rounded-xl px-2 py-2 text-center">
                      <div className="font-black text-base text-primary">{mentor.experience}</div>
                      <div className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide">Tajriba</div>
                    </div>
                    <div className="flex-1 bg-primary/5 rounded-xl px-2 py-2 text-center">
                      <div className="font-black text-base text-primary">{mentor.students}</div>
                      <div className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide">O&apos;quvchi</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-center pt-2">
                    <span className="text-primary text-xs font-bold flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
                      Profilga o'tish <ArrowRight className="size-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-background rounded-3xl border border-border/50">
            <h3 className="text-2xl font-bold mb-2">Mentorlar topilmadi</h3>
            <p className="text-muted-foreground mb-6">Hozircha mentorlar bazaga kiritilmagan.</p>
          </div>
        )}
      </div>
    </div>
  );
}
