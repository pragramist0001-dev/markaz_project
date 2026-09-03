import Link from "next/link";
import { CheckCircle2, MapPin, Mail, Phone, Clock, Send } from "lucide-react";

export default function AboutPage() {
  return (
    <main className="flex-1 py-16">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center rounded-full border bg-primary/10 px-3 py-1 text-sm font-medium text-primary shadow-sm mb-6 border-primary/20">
              Biz haqimizda
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold mb-6 leading-tight">
              IT Center Surxondaryo
            </h1>
            <p className="text-muted-foreground text-lg mb-6 leading-relaxed">
              Bizning markaz yoshlarga zamonaviy IT kasblarini o'rgatish va ularning kelajakda kuchli mutaxassis bo'lib yetishishlariga yordam berish maqsadida tashkil etilgan.
            </p>
            <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
              Zamonaviy texnika bilan jihozlangan xonalar, qulay coworking zonasi va doimiy texnik yordam sizning samarali o'rganishingizni ta'minlaydi.
            </p>
            
            <ul className="space-y-4 mb-10">
              <li className="flex items-center gap-4 card-3d p-4 bg-background">
                <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Clock className="size-5" />
                </div>
                <span className="font-semibold text-foreground">24/7 ishlovchi zamonaviy Coworking markaz</span>
              </li>
              <li className="flex items-center gap-4 card-3d p-4 bg-background">
                <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <CheckCircle2 className="size-5" />
                </div>
                <span className="font-semibold text-foreground">Yuqori tezlikdagi bepul optik internet</span>
              </li>
              <li className="flex items-center gap-4 card-3d p-4 bg-background">
                <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <CheckCircle2 className="size-5" />
                </div>
                <span className="font-semibold text-foreground">IT Kompaniyalar uchun maxsus rezidentlik</span>
              </li>
            </ul>
            
            <Link href="/contact" className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-8 text-base font-semibold text-primary-foreground btn-3d">
              Biz bilan bog'lanish
              <Send className="ml-2 size-5" />
            </Link>
          </div>
          
          <div className="relative">
             {/* Decorative blob behind image */}
             <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full -z-10 transform scale-110" />
             <div className="aspect-[4/5] rounded-3xl bg-secondary relative overflow-hidden border-4 border-background shadow-2xl flex items-center justify-center group">
               <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent mix-blend-overlay" />
               <span className="text-muted-foreground font-semibold text-xl group-hover:scale-110 transition-transform duration-500">Markaz rasmi</span>
             </div>
             
             {/* Floating Badge */}
             <div className="absolute -bottom-6 -left-6 card-3d bg-background p-6 flex items-center gap-4 animate-bounce" style={{animationDuration: '3s'}}>
                <div className="size-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <MapPin className="size-6" />
                </div>
                <div>
                  <p className="font-bold">Termiz shahri</p>
                  <p className="text-sm text-muted-foreground">IT Center binosi</p>
                </div>
             </div>
          </div>
        </div>
      </div>
    </main>
  );
}
