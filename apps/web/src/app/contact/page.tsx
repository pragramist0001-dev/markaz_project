import { MapPin, Phone, Mail, Send } from "lucide-react";

export default function ContactPage() {
  return (
    <main className="flex-1 py-16 bg-secondary/10 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-primary/5 blur-[120px] rounded-bl-full -z-10" />
      <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-primary/5 blur-[120px] rounded-tr-full -z-10" />
      
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <h1 className="text-4xl font-extrabold mb-4">Biz bilan aloqa</h1>
          <p className="text-muted-foreground text-lg">
            Savollaringiz bormi yoki hamkorlik qilmoqchimisiz? Bizga yozing, tez orada siz bilan bog'lanamiz.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          <div className="md:col-span-2 space-y-6">
             <div className="card-3d p-6 flex items-start gap-4 h-full">
               <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                 <MapPin className="size-6" />
               </div>
               <div>
                 <h3 className="font-bold text-lg mb-1">Manzil</h3>
                 <p className="text-muted-foreground">Termiz shahri, IT Center binosi, 1-qavat</p>
               </div>
             </div>
             <div className="card-3d p-6 flex items-start gap-4 h-full">
               <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                 <Phone className="size-6" />
               </div>
               <div>
                 <h3 className="font-bold text-lg mb-1">Telefon</h3>
                 <p className="text-muted-foreground">+998 93 117 58 47</p>
               </div>
             </div>
             <div className="card-3d p-6 flex items-start gap-4 h-full">
               <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                 <Mail className="size-6" />
               </div>
               <div>
                 <h3 className="font-bold text-lg mb-1">Email</h3>
                 <p className="text-primary font-medium">info@itpark-surxondaryo.uz</p>
               </div>
             </div>
          </div>
          
          <div className="md:col-span-3 card-3d p-8 bg-background relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-emerald-300" />
            <h3 className="text-2xl font-bold mb-6">Xabar yuborish</h3>
            
            <form className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-foreground">Ismingiz</label>
                  <input type="text" className="w-full border-2 border-input rounded-xl px-4 py-3 text-sm bg-background focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all shadow-sm" placeholder="Ali Valiyev" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-foreground">Telefon</label>
                  <input type="tel" className="w-full border-2 border-input rounded-xl px-4 py-3 text-sm bg-background focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all shadow-sm" placeholder="+998 __ ___ __ __" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-foreground">Xabaringiz</label>
                <textarea className="w-full border-2 border-input rounded-xl px-4 py-3 text-sm bg-background min-h-[150px] focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all shadow-sm resize-none" placeholder="Xabaringizni yozing..."></textarea>
              </div>
              <button type="button" className="w-full btn-3d h-12 rounded-xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 text-base">
                Yuborish <Send className="size-5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
