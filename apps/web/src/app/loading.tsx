import { Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background">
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
