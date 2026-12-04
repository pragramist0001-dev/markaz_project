"use client";

import Link from "next/link";
import {
  CheckCircle2,
  MapPin,
  Clock,
  Send,
  Award,
  Users,
  Laptop,
  BookOpen,
  TrendingUp,
  Briefcase,
  Target,
  Sparkles,
  Phone,
  Mail,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useSiteData } from "@/context/SiteContext";
import { useLanguage } from "@/context/LanguageContext";
import { CertificatePreview } from "@/components/CertificatePreview";
import { LazyMapEmbed } from "@/components/LazyMapEmbed";

export default function AboutPage() {
  const { t } = useLanguage();
  const { getSetting, getSettingImage } = useSiteData();

  const img1 = getSettingImage("about_image_1", "/hero1.jpg");
  const img2 = getSettingImage("about_image_2", "/hero2.jpg");
  const img3 = getSettingImage("about_image_3", "/hero3.jpg");
  const certImg = getSettingImage("certificate_image", "/certificate.png");

  const address = getSetting("site_address");
  const phone = getSetting("site_phone");
  const email = getSetting("site_email");
  const workHours = getSetting("site_work_hours");
  const mapSrc = getSetting("site_map_src");

  const stats = [
    { value: getSetting("stat_1_value"), label: getSetting("stat_1_label") || "Bitiruvçilar", icon: Users },
    { value: getSetting("stat_2_value"), label: getSetting("stat_2_label") || "Yönalişlar", icon: BookOpen },
    { value: getSetting("stat_3_value"), label: getSetting("stat_3_label") || "Yillik tajriba", icon: TrendingUp },
    { value: getSetting("stat_4_value"), label: getSetting("stat_4_label") || "Coworking", icon: Clock },
  ];

  return (
    <main className="flex-1">
      {/* ─── 1. HERO HEADER ─── */}
      <section className="relative pt-14 pb-16 lg:pt-20 lg:pb-24 bg-secondary/35 border-b border-border/70">
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-5 border border-primary/20">
                <Sparkles className="size-3.5" /> {t("about_badge")}
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6 leading-[1.08] tracking-tight">
                Markazimiz haqida —{" "}
                <span className="text-primary">IT Center Surxondaryo</span>
              </h1>
              <p className="text-muted-foreground text-base md:text-lg mb-5 leading-relaxed">
                {t("about_desc")}
              </p>
              <p className="text-muted-foreground text-base md:text-lg mb-8 leading-relaxed">
                Maqsadimiz — hududdagi yoşlarga xalqaro standartlar asosida zamonaviy IT va dizayn kasblarini örgatiş, ularni real loyihalar bilan tayyorlab, yuqori daromadli mutaxassislarga aylantiriş.
              </p>

              <div className="flex flex-wrap gap-3.5">
                <Link
                  href="/#contact-form"
                  className="inline-flex h-13 items-center justify-center gap-2 rounded-2xl bg-primary px-7 text-base font-bold text-primary-foreground shadow-lg shadow-primary/25 hover:bg-primary/90 hover:-translate-y-0.5 transition-all"
                >
                  Bepul konsultatsiya <Send className="size-4" />
                </Link>
                <Link
                  href="/courses"
                  className="inline-flex h-13 items-center justify-center gap-2 rounded-2xl bg-card border border-border px-7 text-base font-bold text-foreground hover:border-primary hover:text-primary transition-all"
                >
                  Kurslarni köriş <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>

            {/* Right Gallery Bento */}
            <div className="lg:col-span-6 relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 aspect-[16/9] rounded-3xl overflow-hidden border border-border shadow-xl bg-secondary">
                  <img
                    src={img1}
                    alt="IT Center Surxondaryo binosi"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-border shadow-lg bg-secondary">
                  <img
                    src={img2}
                    alt="Öquv jarayoni"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-border shadow-lg bg-secondary">
                  <img
                    src={img3}
                    alt="Coworking zonasi"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Stats Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-14">
            {stats.map((s, i) => (
              <div
                key={i}
                data-aos="fade-up"
                data-aos-delay={Math.min(i * 70, 210)}
                className="bg-card border border-border rounded-2xl p-6 shadow-sm flex items-center gap-4"
              >
                <div className="size-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <s.icon className="size-6" />
                </div>
                <div>
                  <div className="text-2xl md:text-3xl font-black text-foreground">{s.value}</div>
                  <div className="text-xs md:text-sm text-muted-foreground font-semibold">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 2. VALUES & LEARNING ECOSYSTEM ─── */}
      <section className="py-20 bg-secondary/30 border-b border-border/60">
        <div className="container mx-auto px-4 lg:px-8" data-aos="fade-up">
          <div className="text-center max-w-2xl mx-auto mb-14" data-aos="fade-up">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full mb-3">
              Taʼlim muhiti va qadriyatlar
            </div>
            <h2 className="text-3xl md:text-4xl font-black tracking-tight mb-3">
              IT Centerda öqiş nimasi bilan ajralib turadi?
            </h2>
            <p className="text-muted-foreground text-base">
              Biz şunçaki dars ötmaymiz — natija uçun barça şaroitlarni yaratamiz.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Clock,
                title: "24/7 Coworking hududi",
                desc: "Öquvçilarimiz darsdan taşqari istalgan vaqtda markazga kelib, tezkor Wi-Fi va qulay iş joyidan bepul foydalanişlari mumkin.",
              },
              {
                icon: Laptop,
                title: "Zamonaviy texnik jihozlar",
                desc: "Barça öquv xonalari kuçli kompyuterlar, katta ekranlar va uzluksiz optik internet bilan taʼminlangan.",
              },
              {
                icon: Target,
                title: "80% amaliyot, 20% nazariya",
                desc: "Har bir mavzu real loyihalar, kod yoziş va amaliy topşiriqlar orqali mustahkamlanadi.",
              },
              {
                icon: Users,
                title: "Senior mentorlar kömagi",
                desc: "Asosiy öqituvçilardan taşqari, uy vazifalari va qiyin masalalarda yordam beruvçi assistant mentorlar doimo yoningizda.",
              },
              {
                icon: Briefcase,
                title: "Karyera va işga joylaşiş",
                desc: "Kurs yakunida rezyume tayyorlaş, GitHub portfolioni bezaş va hamkor IT kompaniyalarga suhbatga tayyorlaymiz.",
              },
              {
                icon: ShieldCheck,
                title: "Nazorat va muntazam imtihonlar",
                desc: "Har oy yakunida özlaştiriş darajasi tekşiriladi va öquvçilarga şaxsiy tavsiyalar beriladi.",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                data-aos="fade-up"
                data-aos-delay={Math.min(idx * 60, 300)}
                className="bg-card border border-border rounded-2xl p-7 hover:border-primary/40 hover:shadow-md transition-all"
              >
                <div className="size-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-5">
                  <item.icon className="size-6" />
                </div>
                <h3 className="text-xl font-extrabold mb-2.5">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 3. CERTIFICATE SHOWCASE ─── */}
      <section className="py-20 bg-background/55">
        <div className="container mx-auto px-4 lg:px-8" data-aos="fade-up">
          <div
            className="bg-slate-950 text-white rounded-3xl p-8 md:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative overflow-hidden border border-white/10"
            data-aos="fade-up"
          >
            <div className="lg:col-span-7 relative z-10">
              <div className="inline-flex items-center gap-2 bg-white/10 text-primary text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full mb-5">
                <Award className="size-4" /> Rasmiy hujjat
              </div>
              <h2 className="text-3xl md:text-4xl font-black mb-4 tracking-tight">
                Bitiruvçilarga rasmiy sertifikat beriladi
              </h2>
              <p className="text-slate-300 text-base leading-relaxed mb-6 max-w-xl">
                Har bir kurs yakunida öquvçilar yakuniy loyihani himoya qiladi va bilimini tasdiqlovçi rasmiy sertifikatga ega böladi. Bu hujjat işga kirişda sizning malakangizni tasdiqlaydi.
              </p>
              <ul className="space-y-2.5 mb-8 text-sm text-slate-200">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-4.5 text-primary shrink-0" />
                  Yakuniy bitiruv loyihasi himoyasi asosida beriladi
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="size-4.5 text-primary shrink-0" />
                  Portfolio va GitHub loyihalari bilan birga taqdim etiladi
                </li>
              </ul>
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-7 py-3.5 rounded-2xl hover:bg-primary/90 transition-all"
              >
                Kurslarni tanlaş <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="lg:col-span-5 relative z-10">
              <CertificatePreview
                src={certImg}
                alt="Sertifikat namunasi"
                className="rounded-2xl border border-white/15 shadow-2xl w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─── 4. LOCATION & CONTACT INFO ─── */}
      <section className="py-16 bg-secondary/30 border-t border-border/60">
        <div className="container mx-auto px-4 lg:px-8" data-aos="fade-up">
          <div className="flex flex-col lg:flex-row gap-6 items-stretch">
            <div className="lg:w-1/3 bg-card border border-border rounded-3xl p-8 flex flex-col justify-center space-y-6 shadow-sm">
              <h2 className="text-2xl font-black border-b border-border pb-4">
                Bizni topiş oson
              </h2>
              <div className="flex items-start gap-3.5">
                <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <MapPin className="size-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase">Manzil</div>
                  <p className="font-bold text-sm mt-0.5">{address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Phone className="size-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase">Telefon</div>
                  <a href={`tel:${phone.replace(/ /g, "")}`} className="font-black text-base hover:text-primary transition-colors">
                    {phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Mail className="size-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase">Email</div>
                  <a href={`mailto:${email}`} className="font-bold text-sm hover:text-primary transition-colors">
                    {email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Clock className="size-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase">Iş vaqti</div>
                  <p className="font-bold text-sm mt-0.5">{workHours}</p>
                </div>
              </div>
            </div>

            <div className="lg:w-2/3 rounded-3xl overflow-hidden border border-border shadow-sm min-h-[280px] sm:min-h-[380px] bg-card">
              <LazyMapEmbed src={mapSrc} className="h-[280px] sm:h-[380px] lg:h-full" />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
