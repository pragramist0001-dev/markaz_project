"use client";

import React, { useEffect, useRef, useState } from "react";
import { MapPin, ExternalLink } from "lucide-react";

interface LazyMapEmbedProps {
  src: string;
  className?: string;
}

export function LazyMapEmbed({ src, className = "" }: LazyMapEmbedProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || shouldLoad) return;

    if (typeof IntersectionObserver === "undefined") {
      queueMicrotask(() => setShouldLoad(true));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={containerRef} className={`relative w-full h-full bg-secondary/40 ${className}`}>
      {shouldLoad && src ? (
        <iframe
          src={src}
          title="IT Center Surxondaryo xaritada"
          width="100%"
          height="100%"
          className="w-full h-full border-0"
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center text-muted-foreground">
          <MapPin className="size-8 text-primary opacity-75" />
          <p className="text-sm font-medium">Xarita yuklanmoqda...</p>
          {src && (
            <a
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              Xaritada oçiş <ExternalLink className="size-3.5" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
