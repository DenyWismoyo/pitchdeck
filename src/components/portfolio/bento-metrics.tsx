"use client";

import React from "react";
import { motion } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import { 
  Database01Icon, Analytics01Icon, CloudIcon, DashboardSquare01Icon, 
  Rocket01Icon, Shield01Icon, Settings01Icon, 
} from "@hugeicons/core-free-icons";

// Mapper Icon dari teks Database
const IconMap: Record<string, any> = {
  "Database01Icon": Database01Icon,
  "Analytics01Icon": Analytics01Icon,
  "CloudIcon": CloudIcon,
  "DashboardSquare01Icon": DashboardSquare01Icon,
  "Rocket01Icon": Rocket01Icon,
  "Shield01Icon": Shield01Icon,
  "Settings01Icon": Settings01Icon,
  
};

export interface BentoItem {
  id?: string;
  title: string;
  description: string;
  iconName: string;
  isLarge: boolean;
}

export function BentoMetrics({ items = [] }: { items: BentoItem[] }) {
  if (items.length === 0) return null;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-8 py-20">
      <div className="mb-12">
        <h2 className="text-3xl font-semibold tracking-tighter mb-2">Architecture & Impact</h2>
        <p className="text-muted-foreground">Prinsip rekayasa sistem yang memprioritaskan validitas, efisiensi, dan skalabilitas.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[240px]">
        {items.map((item, index) => {
          const SelectedIcon = IconMap[item.iconName] || Database01Icon; // Default icon jika tidak ditemukan
          
          return (
            <motion.div 
              key={item.id || index}
              initial={{ opacity: 0, y: 20 }} 
              whileInView={{ opacity: 1, y: 0 }} 
              viewport={{ once: true }} 
              transition={{ delay: index * 0.1 }}
              className={`bg-card border border-border rounded-3xl p-8 flex flex-col justify-between overflow-hidden relative group hover:border-primary/50 transition-colors ${item.isLarge ? 'md:col-span-2' : ''}`}
            >
              {/* Efek Watermark Icon untuk Box Besar */}
              {item.isLarge && (
                <div className="absolute -right-10 -top-10 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                  <HugeiconsIcon icon={SelectedIcon} size={200} />
                </div>
              )}

              <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-4 shrink-0 z-10">
                <HugeiconsIcon icon={SelectedIcon} size={24} />
              </div>
              
              <div className="z-10">
                <h3 className={`font-semibold mb-2 ${item.isLarge ? 'text-2xl' : 'text-xl'}`}>{item.title}</h3>
                <p className={`text-muted-foreground ${item.isLarge ? 'max-w-md text-base' : 'text-sm'}`}>
                  {item.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}