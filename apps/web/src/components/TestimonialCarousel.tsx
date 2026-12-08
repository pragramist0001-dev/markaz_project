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
      name: "Baxtiyor Öktamov",
      role: "Full-Stack bitiruvçisi",
      text: "Markazdagi taʼlim tizimi va mentorlar yordami bilan 6 oyda Full-Stack dasturçi bölib yetişdim. Hozirda mahalliy kompaniyalarning birida Junior Developer bölib işlayapman. Kattakon rahmat!",
      rating: 5,
    },
    {
      name: "Sardor Aliyev",
      role: "Frontend Dasturçi",
      text: "React va Next.js ni örganiş juda qiziqarli ötdi. Bu yerdagi 24/7 coworking markazi menga özim ustimda işlaşimga katta yordam berdi.",
      rating: 5,
    },
    {
      name: "Malika Tohirova",
      role: "Node.js bitiruvçisi",
      text: "Backend texnologiyalarini örganiş boşida qiyin tuyulgan edi, lekin IT Centerdagi mentorlar har bir mavzuni amaliyot bilan juda zör tuşuntirişdi.",
      rating: 5,
    },
    {
      name: "Jamşid Qodirov",
      role: "Mobil Dasturçi",
      text: "Flutter orqali birinçi ilovamni çiqardim! Kurs davomida real loyihalar qilganimiz işga kirişimda asosiy omil böldi.",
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
              <div className="bg-card dark:bg-white/[0.06] border border-border/80 dark:border-white/10 p-7 rounded-3xl relative h-full flex flex-col shadow-sm hover:shadow-md hover:border-primary/50 hover:-translate-y-1.5 transition-all duration-300">
                <Quote className="absolute top-6 right-6 size-10 text-primary/20" />
                <div className="flex items-center gap-1 mb-5 text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`size-4 ${
                        star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-white/20"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-base leading-relaxed mb-7 text-foreground/85 dark:text-slate-200 flex-1">
                  &quot;{item.text}&quot;
                </p>
                <div className="flex items-center gap-3.5 mt-auto pt-4 border-t border-border/60 dark:border-white/10">
                  <div className="size-12 rounded-full bg-primary/15 border border-primary/30 overflow-hidden flex items-center justify-center font-bold text-lg text-primary shrink-0">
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
                    <h4 className="font-bold text-foreground text-sm">{item.name}</h4>
                    <p className="text-xs text-muted-foreground">{item.role}</p>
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
