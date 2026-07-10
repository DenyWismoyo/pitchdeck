"use client";

import React from "react";
import { motion } from "framer-motion";

export function TechMarquee({ items = [] }: { items: string[] }) {
  if (items.length === 0) return null;

  // Duplikasi array 4x agar transisi infinite loop tidak terputus
  const duplicatedStack = [...items, ...items, ...items, ...items];

  return (
    <div className="w-full overflow-hidden border-y border-border/50 py-6 flex items-center relative bg-muted/10">
      <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
      
      <motion.div
        className="flex gap-16 whitespace-nowrap px-8"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ ease: "linear", duration: 30, repeat: Infinity }}
      >
        {duplicatedStack.map((tech, idx) => (
          <span key={idx} className="text-xl md:text-2xl font-bold text-muted-foreground/40 uppercase tracking-widest">
            {tech}
          </span>
        ))}
      </motion.div>
    </div>
  );
}