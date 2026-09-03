"use client";

import React from "react";
import { LineChart, Brain, Smartphone, Layout, Server, Layers, Infinity as InfinityIcon, ShieldCheck, Monitor, Globe, Gamepad2, BookOpen, Palette } from "lucide-react";

const directions = [
  { name: "Data Analitika", icon: LineChart },
  { name: "Sun'iy Intellekt", icon: Brain },
  { name: "Flutter (Mobil)", icon: Smartphone },
  { name: "Front-end", icon: Layout },
  { name: "Back-end", icon: Server },
  { name: "Full-stack", icon: Layers },
  { name: "DevOps", icon: InfinityIcon },
  { name: "Kiber xavfsizlik", icon: ShieldCheck },
  { name: "Kompyuter savodxonligi", icon: Monitor },
  { name: "Ingliz tili", icon: Globe },
  { name: "IT Kids", icon: Gamepad2 },
  { name: "IT Foundation", icon: BookOpen },
  { name: "Grafik Dizayn", icon: Palette },
];

export const DirectionsMarquee = () => {
  return (
    <div className="w-full relative overflow-hidden py-12 flex">
       {/* Fade edges */}
       <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none"></div>
       <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none"></div>
       
       <div className="flex w-max animate-[scroll_50s_linear_infinite] hover:[animation-play-state:paused]">
         {/* Render three times to ensure infinite smooth scrolling without gaps */}
         {[...Array(3)].map((_, i) => (
           <React.Fragment key={i}>
             {directions.map((dir, j) => (
               <div key={`${i}-${j}`} className="w-72 mx-4 py-4">
                 <div className="group relative p-6 flex flex-col items-center justify-center text-center h-64 cursor-pointer rounded-3xl bg-background border border-primary/20 hover:border-primary/50 transition-all duration-500 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_40px_rgba(16,185,129,0.15)] overflow-hidden">
                   
                   {/* Background Glow Effect */}
                   <div className="absolute -top-10 -right-10 size-40 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all duration-500" />
                   <div className="absolute -bottom-10 -left-10 size-40 bg-emerald-300/10 rounded-full blur-3xl group-hover:bg-emerald-400/20 transition-all duration-500" />
                   
                   {/* Icon Container */}
                   <div className="relative z-10 size-24 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent flex items-center justify-center text-primary mb-6 group-hover:-translate-y-2 group-hover:from-primary group-hover:to-emerald-400 group-hover:text-primary-foreground transition-all duration-500 shadow-inner border border-primary/10 group-hover:border-transparent group-hover:shadow-[0_10px_20px_rgba(16,185,129,0.3)]">
                     <dir.icon className="size-10 stroke-[1.5]" />
                   </div>
                   
                   {/* Text */}
                   <h3 className="relative z-10 font-bold text-xl text-foreground group-hover:text-primary transition-colors tracking-tight">
                     {dir.name}
                   </h3>
                   
                   {/* Small Decorative Line */}
                   <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-1 bg-gradient-to-r from-primary to-emerald-400 group-hover:w-full transition-all duration-500 rounded-t-full"></div>
                 </div>
               </div>
             ))}
           </React.Fragment>
         ))}
       </div>
    </div>
  );
};
