"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import AOS from "aos";
import "aos/dist/aos.css";

export const AOSInit = () => {
  const pathname = usePathname();
  const initializedRef = useRef(false);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;

    let innerTimer = 0;
    const rafId = window.requestAnimationFrame(() => {
      // Wait cleanly until React finishes hydrating Suspense segments before AOS mutates className
      innerTimer = window.setTimeout(() => {
        if (!initializedRef.current) {
          AOS.init({
            easing: "ease-out-cubic",
            once: true,
            offset: 40,
            duration: 600,
            disable: () =>
              window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          });
          initializedRef.current = true;
        } else {
          AOS.refreshHard();
        }
      }, 180);
    });

    const onRefresh = () => {
      if (!initializedRef.current) return;
      window.setTimeout(() => AOS.refresh(), 60);
    };

    window.addEventListener("itc-aos-refresh", onRefresh);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(innerTimer);
      window.removeEventListener("itc-aos-refresh", onRefresh);
    };
  }, [pathname]);

  return null;
};
