"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

interface Flake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  drift: number;
  phase: number;
  opacity: number;
}

function createSnowflakeSprite(color: string): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = 36;
  sprite.height = 36;
  const sctx = sprite.getContext("2d");
  if (!sctx) return sprite;

  const cx = 18;
  const cy = 18;
  const r = 14;
  sctx.strokeStyle = color;
  sctx.lineWidth = 1.8;
  sctx.lineCap = "round";
  sctx.beginPath();

  const branchOffset = r * 0.52;
  const branchLen = r * 0.38;

  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    sctx.moveTo(cx, cy);
    sctx.lineTo(cx + cos * r, cy + sin * r);

    const bx = cx + cos * branchOffset;
    const by = cy + sin * branchOffset;
    sctx.moveTo(bx, by);
    sctx.lineTo(bx + Math.cos(a - 0.58) * branchLen, by + Math.sin(a - 0.58) * branchLen);
    sctx.moveTo(bx, by);
    sctx.lineTo(bx + Math.cos(a + 0.58) * branchLen, by + Math.sin(a + 0.58) * branchLen);
  }
  sctx.stroke();
  return sprite;
}

/**
 * Ultra-fast pre-rendered snowflake sprite overlay (~25fps, zero per-frame vector stroking).
 */
export function WinterSnowOverlay() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("itc_snow");
      if (saved === "off") queueMicrotask(() => setEnabled(false));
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
    if (isAdmin || !enabled || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const lightSprite = createSnowflakeSprite("#0284C7");
    const darkSprite = createSnowflakeSprite("#F0F9FF");

    let width = window.innerWidth;
    let height = window.innerHeight;
    let flakes: Flake[] = [];
    let animId = 0;
    let lastTime = 0;
    const frameInterval = 40; // ~25fps smooth & zero lag

    const makeFlake = (startRandomY: boolean): Flake => ({
      x: Math.random() * width,
      y: startRandomY ? Math.random() * height : -24,
      size: 13 + Math.random() * 13,
      speedY: 0.75 + Math.random() * 1.1,
      drift: (Math.random() - 0.5) * 0.45,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.55 + Math.random() * 0.4,
    });

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      const count = width < 640 ? 12 : 22;
      flakes = Array.from({ length: count }, () => makeFlake(true));
    };

    resize();

    const tick = (ts: number) => {
      animId = requestAnimationFrame(tick);
      if (document.hidden || ts - lastTime < frameInterval) return;
      lastTime = ts;

      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.classList.contains("dark");
      const sprite = isDark ? darkSprite : lightSprite;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += 0.03;
        f.y += f.speedY;
        f.x += f.drift + Math.sin(f.phase) * 0.45;

        if (f.y > height + 24) {
          flakes[i] = makeFlake(false);
          continue;
        }
        if (f.x > width + 20) f.x = -20;
        if (f.x < -20) f.x = width + 20;

        ctx.globalAlpha = isDark ? f.opacity : f.opacity * 0.72;
        ctx.drawImage(sprite, f.x, f.y, f.size, f.size);
      }
      ctx.globalAlpha = 1;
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
