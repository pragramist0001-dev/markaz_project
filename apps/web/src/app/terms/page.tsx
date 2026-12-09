import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen,
  Compass,
  GraduationCap,
  Briefcase,
  SunMoon,
  ShieldAlert,
  HelpCircle,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Foydalaniş Qoʼllanmasi va Şartlar | IT Center Surxondaryo",
  description:
    "IT Center Surxondaryo veb-sayti va Android mobil ilovasidan (uz.itcenter.surxondaryo) foydalaniş qoʼllanmasi hamda rasmiy foydalaniş şartlari.",
};

const GUIDE_STEPS = [
  {
    icon: Compass,
    title: "1. Asosiy menyu va qulay navigatsiya",
    body: "Mobil ilovaning pastki menyusi orqali «Asosiy», «Kurslar», «Ustozlar» va «Study Jobs» bölimlariga bir tegiş bilan ötişingiz mumkin. Yuqori paneldagi quyoş/oy tugmasi orqali kunduzgi (Light) va tungi (Dark) rejimlar, til tugmasi orqali esa Oʼzbek, Rus va Ingliz tillari örtasida almaşiş mumkin.",
  },
  {
    icon: GraduationCap,
    title: "2. Kurslarni tanlaş va ariza topşiriş",
    body: "«Kurslar» bölimida Offline (markazda) hamda Online yönalişlar, dars muddati, narxi va öquv dasturi bilan tanişasiz. Özingizga maʼqul kursni tanlab, «Kursga yoziliş» formasiga ism va telefon raqamingizni kiriting — menejerlarimiz tez orada boğlanişadi.",
  },
  {
    icon: Briefcase,
    title: "3. Study Jobs (Iş va Amaliyot portali)",
    body: "«Study Jobs» bölimida IT vakansiyalar va bitiruvçi dasturçilar rezyumesini körişingiz mumkin. Roʼyxatdan ötgan foydalanuvçilar özi uçun CV yaratib, bir tugma bilan vakansiyalarga ariza yubora oladi.",
  },
  {
    icon: SunMoon,
    title: "4. Light / Dark mavzu va tezkor aloqa",
    body: "Ilova saytdagi kunduzgi yoki tungi rejimni avtomatik ravishda pastki menyu bilan moslashtiradi. Savollar tugʼilganda Telegram (@it_park_surxondaryo) yoki +998 99 777 32 75 raqami orqali töğridan-töğri murojaat qilişingiz mumkin.",
  },
];

const TERMS_RULES = [
  {
    icon: BookOpen,
    title: "5. Foydalaniş şartlari va intellektual mulk",
    body: "Sayt va mobil ilovadagi barcha öquv dasturlari, matnlar, dizaynlar va logotiplar IT Center Surxondaryoʼga tegişli. Maʼlumotlardan tijorat maqsadida ruxsatsiz nusxa köçiriş taqiqlanadi.",
  },
  {
    icon: ShieldAlert,
    title: "6. Foydalanuvçi majburiyatlari",
    body: "Ariza va Study Jobs rezyumesini töldirişda töğri va haqiqiy aloqa maʼlumotlarini kiritişingiz söraladi. Soxta arizalar yuboriş, tizimga avtomatlashtirilgan hujum (spam/DDoS) uyuştiriş qatʼiyan man etiladi.",
  },
  {
    icon: HelpCircle,
    title: "7. Texnik yordam va qayta aloqa",
    body: "Ilova işlaşida texnik nosozlik yoki savol yuzaga kelsa, Telegram (@it_park_surxondaryo), telefon (+998 99 777 32 75) yoki Termiz şahri, Barkamol Avlod köçasi, 29-uy manzilidagi markazimizga murojaat qiling.",
  },
];

export default function TermsAndGuidePage() {
  return (
    <div className="min-h-screen bg-slate-50/70 dark:bg-slate-950 py-14 sm:py-20">
      <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal-600 dark:text-emerald-400 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Boş sahifaga qaytiş
          </Link>
          <Link
            href="/privacy"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-teal-600 dark:hover:text-emerald-400"
          >
            <ShieldCheck className="w-4 h-4" />
            Maxfiylik siyosati
          </Link>
        </div>

        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 sm:p-10 shadow-sm">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 dark:bg-emerald-500/10 text-teal-700 dark:text-emerald-400 text-xs font-semibold mb-4">
            <BookOpen className="w-4 h-4" />
            Rasmiy qoʼllanma • Web &amp; Google Play
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4">
            Foydalaniş Qoʼllanmasi va Şartlar
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed mb-8">
            <strong className="text-slate-900 dark:text-white">IT Center Surxondaryo</strong>{" "}
            mobil ilovasi (<code className="text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">uz.itcenter.surxondaryo</code>)
            va veb-portalidan (<code className="text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">itparktermiz.duckdns.org</code>)
            qulay foydalaniş böyiça qisqa qoʼllanma hamda rasmiy şartlar.
          </p>

          <div className="space-y-5">
            {[...GUIDE_STEPS, ...TERMS_RULES].map((item) => {
              const Icon = item.icon;
              return (
                <section
                  key={item.title}
                  className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-white/5 p-5 sm:p-6"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-teal-600/10 dark:bg-emerald-500/15 text-teal-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                        {item.title}
                      </h2>
                      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.body}
                      </p>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            <span>Oxirgi yangilaniş: 2026-yil</span>
            <span>Aloqa: @it_park_surxondaryo • +998 99 777 32 75</span>
          </div>
        </div>
      </div>
    </div>
  );
}
