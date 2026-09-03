"use client";

import Link from 'next/link';
import Image from 'next/image';
import { BookOpen, Users, MapPin, Moon, Sun, Globe, Menu, X, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useLanguage } from '@/context/LanguageContext';

const getNavLinks = (t: (key: string) => string) => [
  { href: "/", label: t('nav_home') },
  { href: "/courses", label: t('nav_courses'), icon: BookOpen },
  { href: "/mentors", label: t('nav_mentors'), icon: Users },
  { href: "/about", label: t('nav_about'), icon: MapPin },
  { href: "/#contact-form", label: t('nav_contact'), icon: Phone },
];

export function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const [isDark, setIsDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navLinks = getNavLinks(t);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);

    // Initialize theme from localStorage
    const savedTheme = localStorage.getItem('app_theme');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    }

    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('app_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('app_theme', 'light');
    }
  };

  return (
    <>
      <header className={`px-4 lg:px-8 h-24 flex items-center justify-between sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-background/95 backdrop-blur-xl border-b border-primary/10 shadow-sm'
          : 'bg-background/80 backdrop-blur-md'
      }`}>

        {/* Left: Logo */}
        <Link className="flex items-center shrink-0" href="/">
          <img src="/Logo.jpg" alt="IT Center Surxondaryo" className="h-20 md:h-24 w-auto object-contain rounded-2xl" />
        </Link>

        {/* Center: Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-5 py-2.5 rounded-xl text-base lg:text-lg font-bold text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-all"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Language Selector */}
          <div className="relative group hidden sm:block">
            <button className="flex items-center gap-1.5 text-base font-bold cursor-pointer px-4 py-2 rounded-xl hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground uppercase">
              <Globe className="size-5" />
              <span>{lang}</span>
            </button>
            <div className="absolute right-0 top-full mt-2 bg-background border border-border rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all w-32 overflow-hidden z-50">
              <button onClick={() => setLang('uz')} className={`w-full text-left px-4 py-2.5 text-sm hover:bg-secondary font-medium transition-colors ${lang === 'uz' ? 'text-primary' : ''}`}>{t('lang_uz')}</button>
              <button onClick={() => setLang('ru')} className={`w-full text-left px-4 py-2.5 text-sm hover:bg-secondary font-medium transition-colors ${lang === 'ru' ? 'text-primary' : ''}`}>{t('lang_ru')}</button>
              <button onClick={() => setLang('en')} className={`w-full text-left px-4 py-2.5 text-sm hover:bg-secondary font-medium transition-colors ${lang === 'en' ? 'text-primary' : ''}`}>{t('lang_en')}</button>
            </div>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
          >
            {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>

          {/* CTA Button */}
          <Link
            href="/#contact-form"
            className="hidden sm:inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-primary text-primary-foreground text-base font-bold shadow-[0_4px_14px_rgba(118,192,67,0.4)] hover:shadow-[0_6px_20px_rgba(118,192,67,0.5)] hover:-translate-y-0.5 transition-all"
          >
            {t('cta_enroll')}
          </Link>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2.5 rounded-xl hover:bg-secondary transition-colors"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-x-0 top-20 z-40 bg-background/95 backdrop-blur-xl border-b border-primary/10 shadow-xl p-4">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-4 py-3 rounded-xl text-base font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-all"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/#contact-form"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center justify-center h-12 rounded-xl bg-primary text-primary-foreground text-base font-bold"
            >
              {t('cta_enroll')}
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}
