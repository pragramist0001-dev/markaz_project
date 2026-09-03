import { Users, FileText, CheckCircle, Clock } from "lucide-react";

export default function MentorDashboard() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold mb-1">Assalomu alaykum, Ustoz!</h1>
        <p className="text-muted-foreground">Bugungi darslar jadvali va tekshirilishi kerak bo'lgan vazifalar.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-3d p-5 bg-background">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-sm font-medium text-muted-foreground">O'quvchilar</h3>
            <div className="p-2 bg-primary/10 rounded-lg text-primary"><Users className="size-4" /></div>
          </div>
          <p className="text-3xl font-black text-foreground">48</p>
          <p className="text-xs text-muted-foreground mt-2">2 ta faol guruhda</p>
        </div>
        
        <div className="card-3d p-5 bg-background">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-sm font-medium text-muted-foreground">Tekshirish kutmoqda</h3>
            <div className="p-2 bg-orange-500/10 rounded-lg text-orange-500"><Clock className="size-4" /></div>
          </div>
          <p className="text-3xl font-black text-foreground">12</p>
          <p className="text-xs text-muted-foreground mt-2">Yangi yuborilgan vazifalar</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
         <div className="card-3d p-6 bg-background">
            <h3 className="text-lg font-bold mb-4">Bugungi darslar</h3>
            <div className="space-y-3">
               <div className="p-4 border rounded-xl flex items-center justify-between hover:border-primary transition-colors cursor-pointer">
                  <div>
                    <h4 className="font-semibold">FS-24/1 - React Hooks</h4>
                    <p className="text-sm text-muted-foreground">15:00 - 17:00 • 3-xona</p>
                  </div>
                  <button className="btn-3d px-3 py-1.5 bg-primary text-primary-foreground text-sm font-medium rounded-lg">Davomat</button>
               </div>
               <div className="p-4 border rounded-xl flex items-center justify-between hover:border-primary transition-colors cursor-pointer">
                  <div>
                    <h4 className="font-semibold">FS-24/2 - JavaScript Asoslari</h4>
                    <p className="text-sm text-muted-foreground">18:00 - 20:00 • 2-xona</p>
                  </div>
                  <button className="btn-3d px-3 py-1.5 bg-primary text-primary-foreground text-sm font-medium rounded-lg">Davomat</button>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
