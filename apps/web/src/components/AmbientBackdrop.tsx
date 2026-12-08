"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

/**
 * Lightweight animated geometric constellation mesh behind public & Study Jobs pages (~24fps).
 */
export function AmbientBackdrop() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isAdmin = pathname?.startsWith("/admin");

  useEffect(() => {
    if (isAdmin || typeof window === "undefined") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let nodes: NodePoint[] = [];
    let animId = 0;
    let lastTime = 0;
    const frameInterval = 42; // ~24fps ultra smooth
    const mouse = { x: -9999, y: -9999 };

    const initNodes = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;

      const count = width < 640 ? 14 : width < 1024 ? 20 : 26;
      nodes = Array.from({ length: count }, () => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.25 + Math.random() * 0.4;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1.6 + Math.random() * 1.2,
        };
      });
    };

    initNodes();

    const drawFrame = (move: boolean) => {
      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.classList.contains("dark");
      const maxDist = width < 640 ? 130 : 170;
      const mouseDist = 175;

      const dotColor = isDark ? "16, 185, 129" : "13, 148, 136";
      const lineColor = isDark ? "20, 184, 166" : "100, 116, 139";
      const dotAlpha = isDark ? 0.8 : 0.35;
      const lineMaxAlpha = isDark ? 0.28 : 0.12;

      if (move) {
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;

          if (n.x <= 0 || n.x >= width) n.vx *= -1;
          if (n.y <= 0 || n.y >= height) n.vy *= -1;
          n.x = Math.max(0, Math.min(width, n.x));
          n.y = Math.max(0, Math.min(height, n.y));
        }
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < maxDist * maxDist) {
            const alpha = (1 - Math.sqrt(d2) / maxDist) * lineMaxAlpha;
            ctx.strokeStyle = `rgba(${lineColor}, ${alpha.toFixed(2)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        const mdx = a.x - mouse.x;
        const mdy = a.y - mouse.y;
        const md2 = mdx * mdx + mdy * mdy;
        if (md2 < mouseDist * mouseDist) {
          const alpha = (1 - Math.sqrt(md2) / mouseDist) * (lineMaxAlpha * 1.35);
          ctx.strokeStyle = `rgba(${dotColor}, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = `rgba(${dotColor}, ${dotAlpha})`;
      ctx.beginPath();
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        ctx.moveTo(n.x + n.r, n.y);
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    if (reduceMotion) {
      const onResizeStatic = () => {
        initNodes();
        drawFrame(false);
      };
      drawFrame(false);
      window.addEventListener("resize", onResizeStatic);
      return () => window.removeEventListener("resize", onResizeStatic);
    }

    const tick = (ts: number) => {
      animId = requestAnimationFrame(tick);
      if (document.hidden || ts - lastTime < frameInterval) return;
      lastTime = ts;
      drawFrame(true);
    };

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const onMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    animId = requestAnimationFrame(tick);
    window.addEventListener("resize", initNodes);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", initNodes);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [isAdmin]);

  if (isAdmin) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none"
    >
      <div
        className="hidden dark:block absolute -top-44 -left-40 w-[680px] h-[680px] rounded-full opacity-20"
        style={{
          background:
            "radial-gradient(circle, var(--turquoise, #00E0CD) 0%, var(--primary) 28%, transparent 66%)",
        }}
      />
      <div
        className="hidden dark:block absolute top-[8%] -right-44 w-[640px] h-[640px] rounded-full opacity-18"
        style={{
          background:
            "radial-gradient(circle, var(--sapphire, #0F52BA) 0%, #6366F1 30%, transparent 66%)",
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
