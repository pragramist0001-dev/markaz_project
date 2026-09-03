import { BookOpen, CheckSquare, Clock, TrendingUp } from "lucide-react";

export default function StudentDashboard() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold mb-1">Xush kelibsiz, Ali!</h1>
        <p className="text-muted-foreground">Bugungi darslar va vazifalar holati.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-3d p-5 bg-background">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-sm font-medium text-muted-foreground">O'zlashtirish</h3>
            <div className="p-2 bg-primary/10 rounded-lg text-primary"><TrendingUp className="size-4" /></div>
          </div>
          <p className="text-3xl font-black text-foreground">85%</p>
          <div className="w-full bg-muted rounded-full h-1.5 mt-4">
            <div className="bg-primary h-1.5 rounded-full" style={{ width: '85%' }}></div>
          </div>
        </div>
        
        <div className="card-3d p-5 bg-background">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-sm font-medium text-muted-foreground">Faol kurslar</h3>
            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500"><BookOpen className="size-4" /></div>
          </div>
          <p className="text-3xl font-black text-foreground">1</p>
          <p className="text-xs text-muted-foreground mt-2">Full-Stack Web Dasturlash</p>
        </div>
        
        <div className="card-3d p-5 bg-background">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-sm font-medium text-muted-foreground">Topshirilgan vazifalar</h3>
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500"><CheckSquare className="size-4" /></div>
          </div>
          <p className="text-3xl font-black text-foreground">24/30</p>
          <p className="text-xs text-muted-foreground mt-2">So'nggi 7 kunda 3 ta</p>
        </div>
        
        <div className="card-3d p-5 bg-background">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-sm font-medium text-muted-foreground">Keyingi dars</h3>
            <div className="p-2 bg-orange-500/10 rounded-lg text-orange-500"><Clock className="size-4" /></div>
          </div>
          <p className="text-xl font-bold text-foreground">Bugun, 15:00</p>
          <p className="text-xs text-muted-foreground mt-2">React Hooks amaliyoti</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-3d p-6 bg-background">
           <h3 className="text-lg font-bold mb-4">Joriy kurs: Full-Stack Web</h3>
           <div className="border rounded-xl p-4 flex items-center justify-between hover:border-primary transition-colors cursor-pointer mb-3">
             <div className="flex items-center gap-4">
               <div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold">4</div>
               <div>
                 <h4 className="font-semibold">React Hooks - useState & useEffect</h4>
                 <p className="text-sm text-muted-foreground">Davomiyligi: 2 soat</p>
               </div>
             </div>
             <button className="btn-3d px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">Davom etish</button>
           </div>
           
           <div className="border rounded-xl p-4 flex items-center justify-between hover:border-primary transition-colors cursor-pointer opacity-75">
             <div className="flex items-center gap-4">
               <div className="size-12 rounded-lg bg-muted flex items-center justify-center text-muted-foreground font-bold">5</div>
               <div>
                 <h4 className="font-semibold">React Router v6</h4>
                 <p className="text-sm text-muted-foreground">Qulflangan</p>
               </div>
             </div>
           </div>
        </div>
        
        <div className="card-3d p-6 bg-background">
          <h3 className="text-lg font-bold mb-4">Vazifalar</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5"><CheckSquare className="size-5 text-primary" /></div>
              <div>
                <p className="font-medium text-sm">Todo App yaratish (React)</p>
                <p className="text-xs text-muted-foreground">Muddat: Ertaga, 23:59</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-0.5"><CheckSquare className="size-5 text-muted-foreground" /></div>
              <div>
                <p className="font-medium text-sm">Weather API ulanishi</p>
                <p className="text-xs text-muted-foreground">Muddat: Juma, 23:59</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
