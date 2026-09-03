import Link from "next/link";
import { LayoutDashboard, BookOpen, CheckSquare, CreditCard, Award, LogOut } from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-secondary/10 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-background border-r flex flex-col shrink-0">
        <div className="h-16 flex items-center px-6 border-b shrink-0">
          <Link className="flex items-center gap-2 font-bold text-lg" href="/">
             <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
               <span className="text-primary-foreground font-bold">IT</span>
             </div>
             <span>Dashboard</span>
          </Link>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1.5">
          <Link href="/student" className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary/10 text-primary font-medium transition-colors">
             <LayoutDashboard className="size-5" />
             Bosh panel
          </Link>
          <Link href="/student" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground font-medium transition-colors">
             <BookOpen className="size-5" />
             Mening kurslarim
          </Link>
          <Link href="/student" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground font-medium transition-colors">
             <CheckSquare className="size-5" />
             Vazifalar
          </Link>
          <Link href="/student" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground font-medium transition-colors">
             <CreditCard className="size-5" />
             To'lovlar
          </Link>
          <Link href="/student" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground font-medium transition-colors">
             <Award className="size-5" />
             Sertifikatlar
          </Link>
        </nav>
        
        <div className="p-4 border-t shrink-0">
          <button className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-destructive hover:bg-destructive/10 font-medium transition-colors">
             <LogOut className="size-5" />
             Chiqish
          </button>
        </div>
      </aside>
      
      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-background border-b flex items-center justify-between px-6 shrink-0 glass-panel">
           <h2 className="font-semibold text-lg">O'quvchi Kabineti</h2>
           <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                 <p className="text-sm font-semibold">Ali Valiyev</p>
                 <p className="text-xs text-muted-foreground">Full-Stack o'quvchi</p>
              </div>
              <div className="size-10 rounded-full bg-primary/20 border-2 border-primary/30 flex items-center justify-center text-primary font-bold">
                 AV
              </div>
           </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
