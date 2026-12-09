import type { Metadata } from "next";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Database,
  Smartphone,
  Mail,
  Trash2,
  UserCheck,
  ArrowLeft,
  BookOpen,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Maxfiylik va Xavfsizlik Siyosati | IT Center Surxondaryo",
  description:
    "IT Center Surxondaryo veb-platformasi va mobil ilovasi (uz.itcenter.surxondaryo) üçün Google Play Maxfiylik, Xavfsizlik va Data Safety siyosati.",
};

const SECTIONS = [
  {
    icon: Database,
    title: "1. Qaysi maʼlumotlar yiğiladi? (Data Safety)",
    body: "Kurslarga yoziliş, Study Jobs boʼlimiga ariza topşiriş yoki qayta aloqa formalarini töldiriş vaqtida faqat öz xohişingiz bilan kiritgan ism, telefon raqami hamda tanlangan yönaliş maʼlumotlari qabul qilinadi. Mobil ilova (uz.itcenter.surxondaryo) kamera, mikrofon, kontaktlar, SMS yoki geolokatsiyani maxfiy tarzda yiğmaydi va kuzatmaydi.",
  },
  {
    icon: ShieldCheck,
    title: "2. Maʼlumotlardan foydalaniş maqsadi",
    body: "Kiritilgan aloqa maʼlumotlari faqat markaz menejerlari va mentorlari bilan boğlaniş, öquv kurslari hamda Study Jobs iş/amaliyot takliflari böyiça maslahat beriş üçün işlatiladi. Şaxsiy maʼlumotlar üçinçi şaxslarga reklama yoki tijorat maqsadida sotilmaydi.",
  },
  {
    icon: Lock,
    title: "3. Xavfsizlik choralari va şifrlash",
    body: "Barcha aloqa soʼrovlari himoyalangan HTTPS (SSL/TLS) protokoli orqali şifrlangan holda uzatiladi. Server va maʼlumotlar bazasi ruxsatsiz kirişdan, DDoS hujumlardan va XSS/CSRF zaifliklaridan himoyalangan; hisob parollari bcrypt yordamida xeshlanadi.",
  },
  {
    icon: Smartphone,
    title: "4. Mobil ilova va taşqi havolalar",
    body: "Android mobil ilova markazning rasmiy veb-platformasini qulay interfeysda taqdim etadi. Telegram (@it_park_surxondaryo), telefon qönğiroqlari va xaritalar kabi taşqi havolalar qurilmangizdagi tegişli rasmiy ilovalarda xavfsiz oçiladi.",
  },
  {
    icon: Trash2,
    title: "5. Hisob va maʼlumotlarni öçiriş (Account & Data Deletion)",
    body: "Study Jobs profilini yoki kursga yoziliş arizangizdagi şaxsiy maʼlumotlarni bazadan töliq öçirişni xohlasangiz, Telegram (@it_park_surxondaryo) yoki +998 99 777 32 75 raqami orqali sörov yuboring. Murojaatingiz 48 soat içida töliq bajariladi va barcha şaxsiy yozuvlar öçiriladi.",
  },
  {
    icon: UserCheck,
    title: "6. Yoş çegarasi va bolalar xavfsizligi",
    body: "Platforma 13 yoşdan oşgan öquvçilar va dasturçilar üçün möljallangan. Agar voyaga yetmagan şaxs ota-ona ruxsatisiz maʼlumot kiritgan bölsa, murojaat asosida maʼlumotlar darhol öçiriladi.",
  },
  {
    icon: Mail,
    title: "7. Murojaat va masʼul şaxs",
    body: "Maxfiylik va xavfsizlik masalalari böyiça IT Center Surxondaryo maʼmuriyatiga Telegram (@it_park_surxondaryo), telefon (+998 99 777 32 75) yoki Termiz şahri, Barkamol Avlod köçasi, 29-uy manzili orqali murojaat qilişingiz mumkin.",
  },
];

export default function PrivacyPolicyPage() {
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
            href="/terms"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-teal-600 dark:hover:text-emerald-400"
          >
            <BookOpen className="w-4 h-4" />
            Foydalaniş qoʼllanmasi va Şartlar
          </Link>
        </div>

        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-6 sm:p-10 shadow-sm">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 dark:bg-emerald-500/10 text-teal-700 dark:text-emerald-400 text-xs font-semibold mb-4">
            <ShieldCheck className="w-4 h-4" />
            Rasmiy hujjat • Web &amp; Google Play Data Safety
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4">
            Maxfiylik va Xavfsizlik Siyosati
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed mb-8">
            Uşbu siyosat <strong className="text-slate-900 dark:text-white">IT Center Surxondaryo</strong>{" "}
            veb-sayti (<code className="text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">itparktermiz.duckdns.org</code>)
            hamda Android mobil ilovasi (<code className="text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">uz.itcenter.surxondaryo</code>)
            foydalanuvçilarining şaxsiy maʼlumotlarini himoya qiliş va xavfsizlik tartibini belgilaydi.
          </p>

          <div className="space-y-5">
            {SECTIONS.map((section) => {
              const Icon = section.icon;
              return (
                <section
                  key={section.title}
                  className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-white/5 p-5 sm:p-6"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-teal-600/10 dark:bg-emerald-500/15 text-teal-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                        {section.title}
                      </h2>
                      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                        {section.body}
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
