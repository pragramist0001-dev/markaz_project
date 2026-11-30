"use client";

import React from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { Star, Quote } from "lucide-react";
import { resolveImageUrl } from "@/lib/api";

export const TestimonialCarousel = ({
  testimonials = [],
}: {
  testimonials?: any[];
}) => {
  const [emblaRef] = useEmblaCarousel({ loop: true, align: "start" }, [
    Autoplay({ delay: 3500, stopOnInteraction: false }),
  ]);

  const defaultTestimonials = [
    {
      name: "Baxtiyor O'ktamov",
      role: "Full-Stack bitiruvchisi",
      text: "Markazdagi ta'lim tizimi va mentorlar yordami bilan 6 oyda Full-Stack dasturchi bo'lib yetishdim. Hozirda mahalliy kompaniyalarning birida Junior Developer bo'lib ishlayapman. Kattakon rahmat!",
      rating: 5,
    },
    {
      name: "Sardor Aliyev",
      role: "Frontend Dasturchi",
      text: "React va Next.js ni o'rganish juda qiziqarli o'tdi. Bu yerdagi 24/7 coworking markazi menga o'zim ustimda ishlashimga katta yordam berdi.",
      rating: 5,
    },
    {
      name: "Malika Tohirova",
      role: "Node.js bitiruvchisi",
      text: "Backend texnologiyalarini o'rganish boshida qiyin tuyulgan edi, lekin IT Centerdagi mentorlar har bir mavzuni amaliyot bilan juda zo'r tushuntirishdi.",
      rating: 5,
    },
    {
      name: "Jamshid Qodirov",
      role: "Mobil Dasturchi",
      text: "Flutter orqali birinchi ilovamni chiqardim! Kurs davomida real loyihalar qilganimiz ishga kirishimda asosiy omil bo'ldi.",
      rating: 5,
    },
  ];

  const data = testimonials.length > 0 ? testimonials : defaultTestimonials;

  return (
    <div className="overflow-hidden w-full max-w-6xl mx-auto py-6" ref={emblaRef}>
      <div className="flex touch-pan-y -ml-6">
        {data.map((item, i) => {
          const rating = Math.max(1, Math.min(5, Number(item.rating) || 5));
          const avatarUrl = resolveImageUrl(item.avatar);
          return (
            <div
              key={item.id || i}
              className="flex-[0_0_100%] min-w-0 md:flex-[0_0_50%] lg:flex-[0_0_33.333%] pl-6"
            >
              <div className="bg-white/[0.06] backdrop-blur-md border border-white/10 p-7 rounded-3xl relative h-full flex flex-col hover:border-primary/50 hover:-translate-y-1.5 transition-all duration-300">
                <Quote className="absolute top-6 right-6 size-10 text-primary/20" />
                <div className="flex items-center gap-1 mb-5 text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`size-4 ${
                        star <= rating ? "fill-amber-400 text-amber-400" : "text-white/20"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-base leading-relaxed mb-7 text-slate-200 flex-1">
                  &quot;{item.text}&quot;
                </p>
                <div className="flex items-center gap-3.5 mt-auto pt-4 border-t border-white/10">
                  <div className="size-12 rounded-full bg-primary/20 border border-primary/30 overflow-hidden flex items-center justify-center font-bold text-lg text-primary shrink-0">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      item.name?.charAt(0) || "O"
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">{item.name}</h4>
                    <p className="text-xs text-slate-400">{item.role}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
