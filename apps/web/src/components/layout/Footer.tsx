"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail, ArrowRight, Code, Monitor, Server, Smartphone, BookOpen } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

const TelegramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M21.5 2L2 10.5l7 3.5 12.5-12-9 13.5v5l4.5-5 5 5 2.5-18z" />
  </svg>
);

const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const YoutubeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
  </svg>
);

export function Footer() {
  const { t } = useLanguage();
  const [courses, setCourses] = useState<any[]>([]);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/courses`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data && Array.isArray(data)) {
          setCourses(data);
        }
      })
      .catch(() => {});
  }, []);

  const footerLinks = {
    kurslar: courses.map(c => ({
      label: c.name,
      href: `/courses/${c.id}`
    })),
    markaz: [
      { label: t('nav_about'), href: "/about" },
      { label: t('nav_mentors'), href: "/mentors" },
      { label: t('nav_contact'), href: "/#contact-form" },
    ],
  };

  return (
    <footer className="bg-foreground text-background relative overflow-hidden">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes float-icon {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-25px) rotate(15deg); }
        }
        .float-fast { animation: float-icon 4s ease-in-out infinite; }
        .float-slow { animation: float-icon 7s ease-in-out infinite reverse; }
        .float-medium { animation: float-icon 5.5s ease-in-out infinite; }
      `}} />
      
      {/* Background floating icons */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.04] overflow-hidden flex items-center justify-center">
        <Code className="absolute top-[15%] left-[10%] size-24 float-slow" />
        <Monitor className="absolute top-[40%] right-[10%] size-32 float-medium" />
        <Server className="absolute bottom-[10%] left-[20%] size-28 float-fast" />
        <Smartphone className="absolute top-[10%] left-[45%] size-20 float-slow" />
        <BookOpen className="absolute bottom-[20%] right-[30%] size-24 float-medium" />
      </div>

      {/* Main footer */}
      <div className="container mx-auto px-4 lg:px-8 py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-block mb-6 bg-white/5 p-2 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
              <img src="/Logo.jpg" alt="IT Center Surxondaryo" className="h-20 md:h-24 w-auto object-contain rounded-xl" />
            </Link>
            <p className="text-background/60 text-base leading-relaxed mb-6 max-w-xs">
              {t('footer_desc')}
            </p>
            <div className="space-y-4">
              {[
                { icon: Phone,  text: "+998 93 117 58 47" },
                { icon: MapPin, text: "Termiz shahri, IT Center binosi" },
                { icon: Mail,   text: "info@itcenter.uz" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-base font-medium text-background/80">
                  <item.icon className="size-5 text-primary shrink-0" />
                  {item.text}
                </div>
              ))}
            </div>
          </div>

          {/* Kurslar */}
          <div>
            <h4 className="font-bold text-background mb-6 uppercase text-sm tracking-widest">{t('footer_col_1')}</h4>
            <ul className="space-y-4">
              {footerLinks.kurslar.map((link, i) => (
                <li key={i}>
                  <Link href={link.href} className="text-background/70 hover:text-primary text-base font-medium transition-colors flex items-center gap-2 group">
                    <ArrowRight className="size-4 opacity-0 group-hover:opacity-100 -translate-x-3 group-hover:translate-x-0 transition-all" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Markaz */}
          <div>
            <h4 className="font-bold text-background mb-6 uppercase text-sm tracking-widest">{t('footer_col_2')}</h4>
            <ul className="space-y-4">
              {footerLinks.markaz.map((link, i) => (
                <li key={i}>
                  <Link href={link.href} className="text-background/70 hover:text-primary text-base font-medium transition-colors flex items-center gap-2 group">
                    <ArrowRight className="size-4 opacity-0 group-hover:opacity-100 -translate-x-3 group-hover:translate-x-0 transition-all" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-10">
              <h4 className="font-bold text-background mb-5 uppercase text-sm tracking-widest">{t('footer_col_3')}</h4>
              <div className="flex gap-3 mb-8">
                {[
                  { icon: TelegramIcon, href: "https://t.me/it_park_surxandaryo" },
                  { icon: InstagramIcon, href: "https://www.instagram.com/it_park_surxondaryo?igsi=MWJoc3o5azMzZWhlcw==" },
                  { icon: YoutubeIcon, href: "#" },
                ].map((s, i) => (
                  <Link key={i} href={s.href}
                    className="size-11 rounded-lg bg-background/10 hover:bg-primary flex items-center justify-center text-background/80 hover:text-white transition-all">
                    <s.icon className="size-5" />
                  </Link>
                ))}
              </div>

              {/* Certificate */}
              <h4 className="font-bold text-background mb-4 uppercase text-sm tracking-widest">Sertifikat</h4>
              <div className="border border-background/20 rounded-xl overflow-hidden max-w-[250px]">
                <img src="/certificate.png" alt="Sertifikat" className="w-full h-auto bg-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-background/10">
        <div className="container mx-auto px-4 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-background/50 text-sm font-medium">
            {t('footer_rights')}
          </p>
          <div className="flex items-center gap-6">
            <Link href="#" className="text-background/50 hover:text-primary text-sm font-medium transition-colors">{t('footer_privacy')}</Link>
            <Link href="#" className="text-background/50 hover:text-primary text-sm font-medium transition-colors">{t('footer_terms')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
