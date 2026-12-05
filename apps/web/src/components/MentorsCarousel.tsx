"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MentorPortrait } from "@/components/MentorPortrait";

interface MentorsCarouselProps {
  mentors: any[];
  expLabel: string;
  studentsLabel: string;
}

export function MentorsCarousel({
  mentors,
  expLabel,
  studentsLabel,
}: MentorsCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: mentors.length > 1,
      align: "start",
      slidesToScroll: 1,
    },
    [
      Autoplay({
        delay: 3000,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      }),
    ]
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [snapCount, setSnapCount] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
      setSnapCount(emblaApi.scrollSnapList().length);
    };
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  if (!mentors || mentors.length === 0) return null;

  return (
    <div className="relative">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex touch-pan-y -ml-4 sm:-ml-5">
          {mentors.map((m, i) => (
            <div
              key={m.id || i}
              className="flex-[0_0_84%] min-w-0 sm:flex-[0_0_50%] lg:flex-[0_0_33.333%] xl:flex-[0_0_25%] pl-4 sm:pl-5 py-1"
            >
              <Link
                href={`/mentors/${m.id}`}
                className="group bg-card rounded-2xl overflow-hidden border border-border hover:border-primary/50 hover:shadow-md transition-all flex flex-col h-full"
              >
                <div className="aspect-[4/4.2] bg-[#060B15] overflow-hidden relative border-b border-border/60">
                  <MentorPortrait
                    name={m.name}
                    role={m.role}
                    image={m.image}
                    className="group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-xs font-semibold text-primary mb-1 truncate">
                    {m.tag}
                  </div>
                  <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors truncate">
                    {m.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4 truncate">
                    {m.role}
                  </p>

                  <div className="flex items-center justify-between pt-3 mt-auto border-t border-border/60 text-xs text-muted-foreground gap-2">
                    <span className="truncate">
                      {expLabel}:{" "}
                      <strong className="text-foreground">{m.experience}</strong>
                    </span>
                    <span className="truncate">
                      {studentsLabel}:{" "}
                      <strong className="text-foreground">{m.students}</strong>
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {mentors.length > 1 && (
        <div className="flex items-center justify-between gap-4 mt-6">
          <div className="flex items-center gap-1.5 flex-wrap">
            {Array.from({ length: snapCount }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slayd ${idx + 1}`}
                onClick={() => emblaApi?.scrollTo(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === selectedIndex
                    ? "w-6 bg-primary"
                    : "w-1.5 bg-border hover:bg-muted-foreground/50"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={scrollPrev}
              aria-label="Oldingi mentor"
              className="size-9 rounded-xl border border-border bg-card hover:bg-secondary flex items-center justify-center text-foreground transition-colors"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={scrollNext}
              aria-label="Keyingi mentor"
              className="size-9 rounded-xl border border-border bg-card hover:bg-secondary flex items-center justify-center text-foreground transition-colors"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
