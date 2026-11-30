export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background">
      <div className="relative flex flex-col items-center gap-5">
        <div className="relative size-28 flex items-center justify-center">
          <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="45" className="stroke-border" strokeWidth="2" />
            <circle
              cx="50"
              cy="50"
              r="45"
              className="stroke-primary animate-spin"
              strokeWidth="2.5"
              strokeDasharray="180 283"
              strokeLinecap="round"
              style={{ transformOrigin: "center", animationDuration: "1.1s" }}
            />
          </svg>
          <div className="size-19 rounded-2xl overflow-hidden bg-white border border-border/60 p-1.5 flex items-center justify-center">
            <img
              src="/logo.jpg"
              alt="IT Center Surxondaryo"
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
        </div>
        <span className="text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase">
          Yuklanmoqda
        </span>
      </div>
    </div>
  );
}
