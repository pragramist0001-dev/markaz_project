"use client";

import React from "react";

interface SantaHatProps {
  className?: string;
}

export function SantaHat({ className = "" }: SantaHatProps) {
  return (
    <svg
      viewBox="0 0 84 72"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none drop-shadow-[0_3px_6px_rgba(0,0,0,0.3)] ${className}`}
    >
      {/* Plump crimson hat crown */}
      <path
        d="M11 47C12 22 30 7 51 9C63 10 72 18 73 29C73 35 68 38 64 35C59 31 58 24 49 23C36 22 28 32 27 47H11Z"
        fill="#DC2626"
      />
      {/* Rich highlight & fold depth */}
      <path
        d="M16 46C18 26 32 13 49 14C41 18 33 29 31 46H16Z"
        fill="#EF4444"
        opacity="0.55"
      />
      <path
        d="M47 22C57 22 61 30 65 34C61 31 55 26 47 22Z"
        fill="#991B1B"
        opacity="0.45"
      />
      {/* Thick plush white fur brim */}
      <rect
        x="5"
        y="43"
        width="48"
        height="14"
        rx="7"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="1.2"
      />
      {/* Soft puff detail on brim */}
      <circle cx="13" cy="50" r="5" fill="#F8FAFC" />
      <circle cx="45" cy="50" r="5" fill="#F8FAFC" />
      {/* Large round pom-pom */}
      <circle
        cx="71"
        cy="34"
        r="9"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="1.2"
      />
    </svg>
  );
}
