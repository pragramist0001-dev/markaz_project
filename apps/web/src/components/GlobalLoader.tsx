"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

export function GlobalLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(true); // Initial load true

  useEffect(() => {
    // Show loader on route change
    setIsLoading(true);
    
    // Hide loader after a short delay to make it visible
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800); // 800ms delay to make sure they see the beautiful loader

    return () => clearTimeout(timer);
  }, [pathname, searchParams]);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background">
      <div className="relative flex flex-col items-center justify-center gap-8">
        <div className="relative">
          {/* Glow effect behind logo */}
          <div className="absolute inset-0 bg-primary/30 blur-2xl rounded-full animate-pulse" />
          {/* Logo */}
          <img 
            src="/Logo.jpg" 
            alt="IT Center Surxondaryo" 
            className="relative h-20 md:h-24 w-auto rounded-2xl animate-pulse border border-border/50" 
          />
        </div>
        
        {/* Spinner and Text */}
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-10 text-primary animate-spin" />
          <p className="text-primary text-sm font-bold tracking-widest uppercase animate-pulse">
            Yuklanmoqda...
          </p>
        </div>
      </div>
    </div>
  );
}
