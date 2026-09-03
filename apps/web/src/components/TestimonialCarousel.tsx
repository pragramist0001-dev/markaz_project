"use client";

import React, { useEffect } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { Star, Quote } from 'lucide-react';

export const TestimonialCarousel = ({ testimonials = [] }: { testimonials?: any[] }) => {
  const [emblaRef] = useEmblaCarousel({ loop: true, align: 'start' }, [
    Autoplay({ delay: 3000, stopOnInteraction: false })
  ]);

  const defaultTestimonials = [
    {
      name: "Baxtiyor O'ktamov",
      role: "Full-Stack bitiruvchisi",
      text: "Markazdagi ta'lim tizimi va mentorlar yordami bilan 6 oyda Full-Stack dasturchi bo'lib yetishdim. Hozirda mahalliy kompaniyalarning birida Junior Developer bo'lib ishlayapman. Kattakon rahmat!",
      rating: 5
    },
    {
      name: "Sardor Aliyev",
      role: "Frontend Dasturchi",
      text: "React va Next.js ni o'rganish juda qiziqarli o'tdi. Bu yerdagi 24/7 coworking markazi menga o'zim ustimda ishlashimga katta yordam berdi.",
      rating: 5
    },
    {
      name: "Malika Tohirova",
      role: "Node.js bitiruvchisi",
      text: "Backend texnologiyalarini o'rganish boshida qiyin tuyulgan edi, lekin IT Centerdagi mentorlar har bir mavzuni amaliyot bilan juda zo'r tushuntirishdi.",
      rating: 5
    },
    {
      name: "Jamshid Qodirov",
      role: "Mobil Dasturchi",
      text: "Flutter orqali birinchi ilovamni chiqardim! Kurs davomida real loyihalar qilganimiz ishga kirishimda asosiy omil bo'ldi.",
      rating: 5
    }
  ];

  const data = testimonials.length > 0 ? testimonials : defaultTestimonials;

  return (
    <div className="overflow-hidden w-full max-w-6xl mx-auto py-10" ref={emblaRef}>
      <div className="flex touch-pan-y -ml-6">
        {data.map((t, i) => (
          <div key={i} className="flex-[0_0_100%] min-w-0 md:flex-[0_0_50%] lg:flex-[0_0_33.333%] pl-6">
            <div className="glass-panel !bg-white/10 !border-white/20 p-8 rounded-2xl relative h-full flex flex-col hover:-translate-y-2 transition-transform duration-300">
              <Quote className="absolute top-6 right-6 size-12 text-white/10" />
              <div className="flex items-center gap-1 mb-4 text-yellow-400">
                {[...Array(5)].map((_, j) => <Star key={j} className="size-4 fill-current" />)}
              </div>
              <p className="text-lg leading-relaxed mb-8 text-white/90 flex-1">"{t.text}"</p>
              <div className="flex items-center gap-4 mt-auto">
                <div className="size-12 rounded-full bg-white/20 flex items-center justify-center font-bold text-lg shadow-inner">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold">{t.name}</h4>
                  <p className="text-sm text-white/70">{t.role}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
