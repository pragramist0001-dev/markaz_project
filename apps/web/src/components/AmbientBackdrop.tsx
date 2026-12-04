"use client";

import { usePathname } from "next/navigation";

/**
 * Fixed, non-interactive ambient backdrop layer rendered behind page content.
 * Adapts automatically between Light Mode (Turquoise Sapphire Serenade)
 * and Dark Mode (Obsidian Cyan-Indigo) via CSS variables.
 */
export function AmbientBackdrop() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none"
    >
      {/* Top-left Turquoise / Cyan glow orb */}
      <div
        className="absolute -top-36 -left-32 w-[540px] h-[540px] rounded-full blur-[110px] opacity-45 dark:opacity-28 animate-ambient-drift"
        style={{
          background:
            "radial-gradient(circle, var(--turquoise, #00E0CD) 0%, var(--primary) 42%, transparent 72%)",
        }}
      />

      {/* Top-right Sapphire / Indigo glow orb */}
      <div
        className="absolute top-[10%] -right-40 w-[560px] h-[560px] rounded-full blur-[120px] opacity-30 dark:opacity-25 animate-ambient-drift-reverse"
        style={{
          background:
            "radial-gradient(circle, var(--sapphire, #0F52BA) 0%, #6366F1 45%, transparent 74%)",
        }}
      />

      {/* Mid-page warm Serenade / New Year champagne glow */}
      <div
        className="hidden sm:block absolute top-[42%] left-[18%] w-[460px] h-[460px] rounded-full blur-[130px] opacity-55 dark:opacity-18"
        style={{
          background:
            "radial-gradient(circle, rgba(253, 230, 138, 0.55) 0%, var(--serenade-glow, #FFF4E8) 38%, var(--accent) 68%, transparent 80%)",
        }}
      />

      {/* Festive subtle golden star sparkle top-center */}
      <div
        className="hidden md:block absolute -top-20 left-[42%] w-[380px] h-[380px] rounded-full blur-[120px] opacity-25 dark:opacity-15"
        style={{
          background:
            "radial-gradient(circle, rgba(251, 191, 36, 0.45) 0%, transparent 70%)",
        }}
      />

      {/* Bottom-right soft Aqua / Teal aura */}
      <div
        className="absolute -bottom-44 right-[10%] w-[520px] h-[520px] rounded-full blur-[120px] opacity-35 dark:opacity-22 animate-ambient-drift"
        style={{
          background:
            "radial-gradient(circle, var(--accent) 0%, var(--primary) 40%, transparent 72%)",
        }}
      />

      {/* Subtle architectural corner rings */}
      <svg
        className="absolute -top-24 right-[6%] w-[420px] h-[420px] text-primary opacity-[0.055] dark:opacity-[0.07]"
        viewBox="0 0 400 400"
        fill="none"
      >
        <circle cx="200" cy="200" r="185" stroke="currentColor" strokeWidth="1" strokeDasharray="6 8" />
        <circle cx="200" cy="200" r="135" stroke="currentColor" strokeWidth="1" />
        <circle cx="200" cy="200" r="85" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
      </svg>

      <svg
        className="hidden md:block absolute bottom-[12%] -left-24 w-[360px] h-[360px] text-ring opacity-[0.05] dark:opacity-[0.06]"
        viewBox="0 0 400 400"
        fill="none"
      >
        <circle cx="200" cy="200" r="170" stroke="currentColor" strokeWidth="1" strokeDasharray="5 9" />
        <circle cx="200" cy="200" r="110" stroke="currentColor" strokeWidth="1" />
      </svg>
    </div>
  );
}
