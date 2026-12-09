"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X, ZoomIn } from "lucide-react";

interface CertificatePreviewProps {
  src: string;
  alt?: string;
  className?: string;
}

const subscribeNoop = () => () => {};

export function CertificatePreview({
  src,
  alt = "Sertifikat namunasi",
  className = "",
}: CertificatePreviewProps) {
  const [open, setOpen] = useState(false);
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const modal =
    open && mounted
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative bg-white rounded-2xl p-2 sm:p-3 shadow-2xl max-w-[92vw] sm:max-w-2xl md:max-w-3xl w-auto flex flex-col items-center"
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Yopiş"
                className="absolute -top-3.5 -right-3.5 size-9 sm:size-10 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center transition-colors shadow-lg border-2 border-white cursor-pointer"
              >
                <X className="size-4 sm:size-5" />
              </button>

              <img
                src={src}
                alt={alt}
                className="block max-h-[75vh] max-w-[86vw] sm:max-w-[78vw] md:max-w-[680px] w-auto h-auto object-contain rounded-xl"
              />
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Sertifikatni yaqindan köriş"
        className={`group relative block overflow-hidden bg-white text-left cursor-pointer ${className}`}
      >
        <img
          src={src}
          alt={alt}
          className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/35 transition-colors flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 bg-white/95 text-slate-900 text-xs font-bold px-3 py-1.5 rounded-lg shadow-md">
            <ZoomIn className="size-3.5 text-primary" /> Yaqindan köriş
          </span>
        </span>
      </button>

      {modal}
    </>
  );
}
