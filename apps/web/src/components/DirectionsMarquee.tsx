"use client";

import React from "react";
import Link from "next/link";
import {
  LineChart,
  Brain,
  Smartphone,
  Layout,
  Server,
  Layers,
  Infinity as InfinityIcon,
  ShieldCheck,
  Monitor,
  Globe,
  Gamepad2,
  BookOpen,
  Palette,
  Code,
} from "lucide-react";
import {
  DEFAULT_DIRECTIONS,
  DirectionItem,
  useSiteData,
} from "@/context/SiteContext";

const ICON_CYCLE = [
  LineChart,
  Brain,
  Smartphone,
  Layout,
  Server,
  Layers,
  InfinityIcon,
  ShieldCheck,
  Monitor,
  Globe,
  Gamepad2,
  BookOpen,
  Palette,
  Code,
];

export const DirectionsMarquee = () => {
  const { getSettingJson } = useSiteData();
  const directions = getSettingJson<DirectionItem[]>(
    "site_directions",
    DEFAULT_DIRECTIONS
  );
  const items = directions.length > 0 ? directions : DEFAULT_DIRECTIONS;

  return (
    <div className="w-full relative overflow-hidden py-6 flex">
      {/* Fade edges */}
      <div className="absolute inset-y-0 left-0 w-24 md:w-36 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-24 md:w-36 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

      <div className="flex w-max animate-[scroll_55s_linear_infinite] hover:[animation-play-state:paused]">
        {[...Array(3)].map((_, i) => (
          <React.Fragment key={i}>
            {items.map((dir, j) => {
              const Icon = ICON_CYCLE[j % ICON_CYCLE.length];
              return (
                <Link
                  href="/courses"
                  key={`${i}-${j}`}
                  className="w-60 mx-3 py-2 shrink-0 group"
                >
                  <div className="relative p-5 flex items-center gap-4 rounded-2xl bg-card border border-border hover:border-primary/50 transition-all duration-300 shadow-sm hover:shadow-lg hover:-translate-y-1">
                    <div className="size-13 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                      <Icon className="size-6 stroke-[1.8]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors truncate">
                        {dir.name}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        {dir.tag}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
