"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  MapPin,
  Phone,
  Mail,
  Globe,
  Award,
  Briefcase,
  GraduationCap,
  Code2,
  ExternalLink,
  Languages,
} from "lucide-react";
import { resolveImageUrl } from "@/lib/api";
import { safeJsonParse } from "@/lib/portalApi";

interface DeveloperCvModalProps {
  developer: any | null;
  onClose: () => void;
}

export function DeveloperCvModal({ developer, onClose }: DeveloperCvModalProps) {
  useEffect(() => {
    if (!developer) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [developer, onClose]);

  if (!developer || typeof document === "undefined") return null;

  const skills = safeJsonParse<string[]>(developer.skills, []);
  const languages = safeJsonParse<string[]>(developer.languages, []);
  const experience = safeJsonParse<any[]>(developer.experience, []);
  const education = safeJsonParse<any[]>(developer.education, []);
  const projects = safeJsonParse<any[]>(developer.projects, []);
  const avatarUrl = resolveImageUrl(developer.user?.avatar);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[9998] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-background border border-border rounded-2xl max-w-3xl w-full max-h-[88vh] overflow-y-auto shadow-2xl relative"
      >
        {/* Top Header */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-md border-b border-border px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-primary uppercase tracking-wider">
            Nomzod Rezyumesi (CV)
          </div>
          <button
            type="button"
            onClick={onClose}
            className="size-9 rounded-xl bg-secondary hover:bg-secondary/80 flex items-center justify-center text-foreground"
          >
            <X className="size-4.5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-7">
          {/* Profile Summary */}
          <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
            <div className="size-20 sm:size-24 rounded-2xl bg-primary/10 border border-border overflow-hidden flex items-center justify-center shrink-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={developer.user?.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl font-black text-primary">
                  {developer.user?.fullName?.[0] || "D"}
                </span>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h2 className="text-2xl font-black text-foreground">
                  {developer.user?.fullName}
                </h2>
                {developer.isGraduate && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-primary/10 text-primary px-2.5 py-0.5 rounded-full">
                    <Award className="size-3" /> IT Center bitiruvchisi
                  </span>
                )}
              </div>
              <p className="text-base font-bold text-primary mb-2">
                {developer.title} • {developer.level}
              </p>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" /> {developer.city}
                </span>
                <span>• {developer.format}</span>
                {developer.expectedSalary && (
                  <span className="font-bold text-foreground">
                    • Maosh: {developer.expectedSalary}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Bio */}
          {developer.bio && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2">
                Mutaxassis haqida
              </h3>
              <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                {developer.bio}
              </p>
            </div>
          )}

          {/* Skills */}
          {skills.length > 0 && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2.5 flex items-center gap-1.5">
                <Code2 className="size-4 text-primary" /> Texnik ko&apos;nikmalar
              </h3>
              <div className="flex flex-wrap gap-2">
                {skills.map((sk, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-lg bg-secondary border border-border text-xs font-bold text-foreground"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Experience */}
          {experience.length > 0 && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                <Briefcase className="size-4 text-primary" /> Ish tajribasi
              </h3>
              <div className="space-y-3">
                {experience.map((exp, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-secondary/40 border border-border">
                    <div className="flex flex-wrap justify-between gap-2 mb-1">
                      <span className="font-bold text-sm text-foreground">{exp.role}</span>
                      <span className="text-xs text-muted-foreground">{exp.period}</span>
                    </div>
                    <div className="text-xs font-semibold text-primary mb-1.5">{exp.company}</div>
                    {exp.desc && (
                      <p className="text-xs text-muted-foreground leading-relaxed">{exp.desc}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {projects.length > 0 && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
                Loyihalar (Portfolio)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {projects.map((proj, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-border bg-card">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-bold text-sm">{proj.name}</span>
                      {proj.link && (
                        <a
                          href={proj.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline inline-flex items-center gap-1 text-xs font-semibold"
                        >
                          Ko&apos;rish <ExternalLink className="size-3" />
                        </a>
                      )}
                    </div>
                    {proj.desc && (
                      <p className="text-xs text-muted-foreground leading-relaxed">{proj.desc}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education & Languages */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {education.length > 0 && (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2.5 flex items-center gap-1.5">
                  <GraduationCap className="size-4 text-primary" /> Ta&apos;lim
                </h3>
                <div className="space-y-2.5">
                  {education.map((edu, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-secondary/40 border border-border">
                      <div className="font-bold text-sm">{edu.place}</div>
                      <div className="text-xs text-muted-foreground">{edu.degree}</div>
                      <div className="text-[11px] text-primary font-semibold mt-0.5">{edu.period}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {languages.length > 0 && (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2.5 flex items-center gap-1.5">
                  <Languages className="size-4 text-primary" /> Tillar
                </h3>
                <div className="flex flex-wrap gap-2">
                  {languages.map((lang, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-lg bg-secondary/60 border border-border text-xs font-semibold"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Contact Links */}
          <div className="pt-5 border-t border-border">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
              Bog&apos;lanish
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {developer.user?.phone && (
                <a
                  href={`tel:${developer.user.phone.replace(/ /g, "")}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold"
                >
                  <Phone className="size-3.5" /> {developer.user.phone}
                </a>
              )}
              {developer.telegram && (
                <a
                  href={
                    developer.telegram.startsWith("http")
                      ? developer.telegram
                      : `https://t.me/${developer.telegram.replace(/^@/, "")}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 text-white text-xs font-bold"
                >
                  Telegram
                </a>
              )}
              {developer.user?.email && (
                <a
                  href={`mailto:${developer.user.email}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-secondary text-foreground text-xs font-bold border border-border"
                >
                  <Mail className="size-3.5" /> {developer.user.email}
                </a>
              )}
              {developer.github && (
                <a
                  href={developer.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-secondary text-foreground text-xs font-bold border border-border"
                >
                  GitHub <ExternalLink className="size-3" />
                </a>
              )}
              {developer.portfolioUrl && (
                <a
                  href={developer.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-secondary text-foreground text-xs font-bold border border-border"
                >
                  <Globe className="size-3.5" /> Portfolio
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
