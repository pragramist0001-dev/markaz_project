"use client";

import React from "react";
import { resolveImageUrl } from "@/lib/api";

interface MentorPortraitProps {
  name?: string | null;
  role?: string | null;
  image?: string | null;
  className?: string;
  size?: "card" | "hero";
}

function getInitials(name?: string | null): string {
  const parts = String(name || "M")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "M";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function MentorPortrait({
  name,
  role,
  image,
  className = "",
  size = "card",
}: MentorPortraitProps) {
  const src = resolveImageUrl(image);
  const initials = getInitials(name);

  if (src) {
    return (
      <div className="relative w-full h-full bg-[#060B15] flex items-center justify-center overflow-hidden">
        <img
          src={src}
          alt={name || "Mentor"}
          loading="lazy"
          decoding="async"
          className={`w-full h-full object-contain object-center ${className}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-white flex flex-col justify-between p-5 select-none overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-40 dark:opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(148,163,184,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.22) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="relative flex items-center justify-between text-[11px] font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400">
        <span>IT Center</span>
        <span>Mentor</span>
      </div>
      <div className="relative my-auto flex items-center justify-center">
        <span
          className={`font-black tracking-tight text-slate-800 dark:text-slate-100 ${
            size === "hero" ? "text-6xl sm:text-7xl" : "text-5xl"
          }`}
        >
          {initials}
        </span>
      </div>
      <div className="relative border-t border-slate-200 dark:border-white/10 pt-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 truncate">
        {role || "Senior Mentor"}
      </div>
    </div>
  );
}
