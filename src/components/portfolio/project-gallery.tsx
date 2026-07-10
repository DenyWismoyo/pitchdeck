"use client";

import React from "react";
import { motion } from "framer-motion";

export function ProjectGallery({ images = [] }: { images: string[] }) {
  if (!images || images.length === 0) return null;

  // Duplikasi array gambar untuk menciptakan efek infinite loop yang mulus
  const duplicatedImages = [...images, ...images, ...images];

  return (
    <div className="w-full mt-10 overflow-hidden rounded-3xl border border-border/50 bg-muted/10 relative">
      {/* Efek Shadow di Kiri dan Kanan agar tidak terpotong kaku */}
      <div className="absolute left-0 top-0 bottom-0 w-12 md:w-24 bg-gradient-to-r from-muted/50 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-12 md:w-24 bg-gradient-to-l from-muted/50 to-transparent z-10 pointer-events-none" />
      
      <div className="py-8 flex items-center">
        <motion.div
          className="flex gap-6 px-6"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ ease: "linear", duration: images.length * 12, repeat: Infinity }}
        >
          {duplicatedImages.map((src, idx) => (
            <div 
              key={idx} 
              className="relative shrink-0 w-[280px] md:w-[420px] aspect-video rounded-xl overflow-hidden border border-border/60 shadow-md group"
            >
              <img 
                src={src} 
                alt={`Project Showcase ${idx}`} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}