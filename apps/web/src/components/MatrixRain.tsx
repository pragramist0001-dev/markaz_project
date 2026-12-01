"use client";

import React, { useEffect, useRef } from "react";

const MATRIX_CHARS =
  "01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>{}[]/*#$@";

export function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fontSize = 15;
    let columns = 0;
    let drops: number[] = [];
    let animId = 0;
    let lastTime = 0;
    const frameInterval = 42; // ~24fps classic crisp terminal rain cadence

    const initGrid = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      columns = Math.ceil(width / fontSize);
      drops = Array.from({ length: columns }, () =>
        Math.floor(Math.random() * -(height / fontSize))
      );

      ctx.fillStyle = "#040B1A";
      ctx.fillRect(0, 0, width, height);
    };

    initGrid();

    const draw = (timestamp: number) => {
      animId = requestAnimationFrame(draw);
      if (timestamp - lastTime < frameInterval) return;
      lastTime = timestamp;

      const width = window.innerWidth;
      const height = window.innerHeight;

      // Subtle fade trail
      ctx.fillStyle = "rgba(4, 11, 26, 0.08)";
      ctx.fillRect(0, 0, width, height);

      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;

      for (let i = 0; i < columns; i++) {
        const yPos = drops[i] * fontSize;
        if (yPos > 0) {
          const char =
            MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
          const xPos = i * fontSize;

          // Bright leading glyph, turquoise/sapphire body
          if (Math.random() > 0.88) {
            ctx.fillStyle = "#89ECDA";
          } else if (Math.random() > 0.45) {
            ctx.fillStyle = "#00E0CD";
          } else {
            ctx.fillStyle = "#0F52BA";
          }

          ctx.fillText(char, xPos, yPos);
        }

        if (yPos > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i] += 1;
      }
    };

    animId = requestAnimationFrame(draw);
    window.addEventListener("resize", initGrid);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", initGrid);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none select-none"
    />
  );
}
