"use client";

import React from "react";
import { motion } from "framer-motion";

export interface RoadmapItem {
  id?: string;
  year: string;
  title: string;
  description: string;
  order: number;
}

export function RoadmapTimeline({ items = [] }: { items: RoadmapItem[] }) {
  if (items.length === 0) return null;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-8 py-24">
      <div className="mb-16 text-center">
        <h2 className="text-3xl font-semibold tracking-tighter mb-4">Evolution & Roadmap</h2>
        <p className="text-muted-foreground">Dari digitalisasi lokal menuju arsitektur SaaS yang skalabel.</p>
      </div>

      <div className="relative border-l border-border/50 ml-4 md:ml-0 md:left-1/2 md:-translate-x-1/2">
        {items.map((item, index) => (
          <motion.div 
            key={item.id || index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ delay: index * 0.2 }}
            className={`mb-12 relative flex items-center w-full ${index % 2 === 0 ? 'md:justify-start' : 'md:justify-end'}`}
          >
            {/* Titik Timeline */}
            <div className="absolute left-[-5px] md:left-1/2 md:-translate-x-1/2 size-3 bg-primary rounded-full shadow-[0_0_10px_var(--color-primary)] z-10" />
            
            {/* Konten Timeline */}
            <div className={`ml-8 md:ml-0 md:w-5/12 p-6 bg-card border border-border rounded-2xl hover:border-primary/30 transition-colors ${index % 2 === 0 ? 'md:mr-auto' : 'md:ml-auto'}`}>
              <span className="text-xs font-bold text-primary mb-2 block tracking-wider uppercase">{item.year}</span>
              <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">{item.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}