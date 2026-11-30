"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Award, Loader2 } from "lucide-react";
import { useSiteData } from "@/context/SiteContext";
import { resolveImageUrl } from "@/lib/api";

export default function MentorsPage() {
  const { mentors, loading } = useSiteData();

  return (
    <div className="min-h-screen pt-14 pb-20 bg-background relative overflow-hidden">
      <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px] -z-10 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-emerald-300/10 rounded-full blur-[120px] -z-10 pointer-events-none" />

      <div className="container max-w-7xl mx-auto px-4 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-8 transition-colors group font-semibold"
        >
          <ArrowLeft className="size-4 group-hover:-translate-x-1 transition-transform" />
          Bosh sahifaga qaytish
        </Link>

        <div className="text-center mb-14">
          <div className="inline-flex items-center rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-4">
            Jamoamiz
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">
            Barcha Mentorlar
          </h1>
          <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto">
            Har biri o&apos;z yo&apos;nalishida Senior darajasiga yetgan, real loyihalarda ishlagan mutaxassislar.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="size-10 text-primary animate-spin" />
          </div>
        ) : mentors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {mentors.map((mentor, i) => {
              const mentorImg = resolveImageUrl(mentor.image);
              return (
                <Link
                  href={`/mentors/${mentor.id}`}
                  key={mentor.id || i}
                  className="group block bg-card rounded-3xl overflow-hidden border border-border shadow-sm hover:shadow-xl hover:-translate-y-1.5 hover:border-primary/40 transition-all duration-300"
                >
                  <div className="relative h-64 overflow-hidden bg-secondary">
                    {mentorImg ? (
                      <img
                        src={mentorImg}
                        alt={mentor.name}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div
                        className={`w-full h-full bg-gradient-to-br ${
                          mentor.colorGradient || "from-[#76C043] to-[#2E7D32]"
                        } flex flex-col items-center justify-center gap-3`}
                      >
                        <div className="size-20 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm shadow-sm">
                          <span className="text-white font-black text-5xl">
                            {mentor.name?.[0] || "M"}
                          </span>
                        </div>
                      </div>
                    )}
                    <div className="absolute top-3 left-3 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-sm">
                      {mentor.tag}
                    </div>
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-background/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-[10px] font-bold text-emerald-600 shadow-sm">
                      <span className="size-2 bg-emerald-500 rounded-full animate-pulse" /> Faol
                    </div>
                  </div>
                  <div className="p-5 text-center">
                    <h3 className="font-extrabold text-xl mb-0.5 group-hover:text-primary transition-colors">
                      {mentor.name}
                    </h3>
                    <p className="text-primary text-sm font-semibold mb-4 flex items-center justify-center gap-1">
                      <Award className="size-3.5 shrink-0" /> {mentor.role}
                    </p>

                    <div className="flex gap-2 mb-4">
                      <div className="flex-1 bg-primary/5 rounded-xl px-2 py-2 text-center border border-primary/10">
                        <div className="font-black text-base text-primary">
                          {mentor.experience}
                        </div>
                        <div className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide">
                          Tajriba
                        </div>
                      </div>
                      <div className="flex-1 bg-primary/5 rounded-xl px-2 py-2 text-center border border-primary/10">
                        <div className="font-black text-base text-primary">
                          {mentor.students}
                        </div>
                        <div className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wide">
                          O&apos;quvchi
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-center pt-1">
                      <span className="text-primary text-xs font-bold flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
                        Profilga o&apos;tish <ArrowRight className="size-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20 bg-card rounded-3xl border border-border">
            <h3 className="text-2xl font-bold mb-2">Mentorlar topilmadi</h3>
            <p className="text-muted-foreground mb-6">
              Hozircha mentorlar bazaga kiritilmagan.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
