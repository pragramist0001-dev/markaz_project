"use client";

import { useSyncExternalStore } from "react";
import { useSiteData } from "@/context/SiteContext";

const subscribe = () => () => {};

function safeHttpUrl(raw: string): string | null {
  const v = (raw || "").trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  return null;
}

export function SocialSidebar() {
  const { getSetting } = useSiteData();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  if (!mounted) return null;

  const igUrl = safeHttpUrl(getSetting("social_instagram"));
  const tgUrl = safeHttpUrl(getSetting("social_telegram"));
  const ytUrl = safeHttpUrl(getSetting("social_youtube"));

  if (!igUrl && !tgUrl && !ytUrl) return null;

  return (
    <div className="fixed right-0 top-1/2 -translate-y-1/2 z-40 flex flex-col items-end gap-1.5 md:gap-2">
      {igUrl && (
        <a
          href={igUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
        className="group/insta relative flex items-center justify-center size-10 md:size-12 rounded-l-xl bg-background/95 border border-r-0 border-border shadow-lg md:hover:w-32 transition-all duration-300 overflow-hidden"
      >
        <div className="absolute left-0 flex items-center justify-center size-10 md:size-12 shrink-0">
          <svg viewBox="0 0 24 24" className="size-4 md:size-5 text-foreground group-hover/insta:text-pink-500 transition-colors" fill="currentColor">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069Zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
          </svg>
        </div>
        <span className="hidden md:inline-block absolute left-12 text-sm font-bold opacity-0 group-hover/insta:opacity-100 transition-opacity whitespace-nowrap text-pink-500">
          Instagram
        </span>
      </a>
      )}

      {tgUrl && (
      <a
        href={tgUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Telegram"
        className="group/tg relative flex items-center justify-center size-10 md:size-12 rounded-l-xl bg-background/95 border border-r-0 border-border shadow-lg md:hover:w-32 transition-all duration-300 overflow-hidden"
      >
        <div className="absolute left-0 flex items-center justify-center size-10 md:size-12 shrink-0">
          <svg viewBox="0 0 24 24" className="size-4 md:size-5 text-foreground group-hover/tg:text-blue-500 transition-colors" fill="currentColor">
            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.223-.548.223l.188-2.85 5.18-4.686c.223-.204-.054-.31-.346-.116l-6.4 4.024-2.76-.86c-.6-.185-.612-.6.125-.89l10.736-4.137c.497-.185.932.115.77 1.074z" />
          </svg>
        </div>
        <span className="hidden md:inline-block absolute left-12 text-sm font-bold opacity-0 group-hover/tg:opacity-100 transition-opacity whitespace-nowrap text-blue-500">
          Telegram
        </span>
      </a>
      )}

      {ytUrl && (
      <a
        href={ytUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="YouTube"
        className="group/yt relative flex items-center justify-center size-10 md:size-12 rounded-l-xl bg-background/95 border border-r-0 border-border shadow-lg md:hover:w-32 transition-all duration-300 overflow-hidden"
      >
        <div className="absolute left-0 flex items-center justify-center size-10 md:size-12 shrink-0">
          <svg viewBox="0 0 24 24" className="size-4 md:size-5 text-foreground group-hover/yt:text-red-500 transition-colors" fill="currentColor">
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.5 12 3.5 12 3.5s-7.505 0-9.377.55a3.016 3.016 0 0 0-2.122 2.136C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.55 9.376.55 9.376.55s7.505 0 9.377-.55a3.016 3.016 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
          </svg>
        </div>
        <span className="hidden md:inline-block absolute left-12 text-sm font-bold opacity-0 group-hover/yt:opacity-100 transition-opacity whitespace-nowrap text-red-500">
          YouTube
        </span>
      </a>
      )}
    </div>
  );
}
