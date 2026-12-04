"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  drift: number;
  phase: number;
  opacity: number;
  crystal: boolean;
}

/**
 * Lightweight, GPU-friendly winter snowfall canvas overlay for public & Study Jobs pages.
 * Automatically disabled on /admin routes, when document is hidden, or when user disables snow.
 */
export function WinterSnowOverlay() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("itc_snow");
      if (saved === "off") setEnabled(false);
    } catch {}

    const onToggle = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      setEnabled(Boolean(custom.detail));
    };
    window.addEventListener("itc-snow-toggle", onToggle);
    return () => window.removeEventListener("itc-snow-toggle", onToggle);
  }, []);

  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    if (isAdmin || !enabled) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let flakes: Flake[] = [];
    let animId = 0;
    let lastTime = 0;
    const frameInterval = 33; // ~30fps smooth gentle snow

    const makeFlake = (startRandomY: boolean): Flake => ({
      x: Math.random() * width,
      y: startRandomY ? Math.random() * height : -12,
      r: 1.4 + Math.random() * 2.8,
      speedY: 0.45 + Math.random() * 0.95,
      drift: (Math.random() - 0.5) * 0.35,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.35 + Math.random() * 0.5,
      crystal: Math.random() > 0.84,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 24 : 42;
      flakes = Array.from({ length: count }, () => makeFlake(true));
    };

    resize();

    const drawCrystal = (x: number, y: number, r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        const dx = Math.cos(a) * r * 1.45;
        const dy = Math.sin(a) * r * 1.45;
        ctx.moveTo(x - dx, y - dy);
        ctx.lineTo(x + dx, y + dy);
      }
      ctx.stroke();
    };

    const tick = (ts: number) => {
      animId = requestAnimationFrame(tick);
      if (document.hidden || ts - lastTime < frameInterval) return;
      lastTime = ts;

      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.classList.contains("dark");

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += 0.02;
        f.y += f.speedY;
        f.x += f.drift + Math.sin(f.phase) * 0.35;

        if (f.y > height + 14) {
          flakes[i] = makeFlake(false);
          continue;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        ctx.save();
        ctx.globalAlpha = isDark ? f.opacity * 0.85 : f.opacity * 0.72;
        if (f.crystal) {
          ctx.strokeStyle = isDark ? "#A5F3FC" : "#0EA5E9";
          ctx.lineWidth = 1;
          drawCrystal(f.x, f.y, f.r);
        } else {
          ctx.fillStyle = isDark ? "#E0F7FA" : "#38BDF8";
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    animId = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [isAdmin, enabled]);

  if (isAdmin || !enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none select-none"
    />
  );
}
