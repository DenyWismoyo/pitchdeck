"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import { Mail01Icon, SmartPhone01Icon, Cancel01Icon, Link01Icon } from "@hugeicons/core-free-icons";

export function FloatingContact() {
  const [isOpen, setIsOpen] = useState(false);

  // Konfigurasi Link Kontak
  const contactLinks = [
    {
      name: "Email",
      icon: Mail01Icon,
      href: "mailto:wismoyo.dev@gmail.com",
      color: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    },
    {
      name: "WhatsApp",
      icon: SmartPhone01Icon,
      href: "https://wa.me/6285777117587", // Ubah dengan nomor WA Anda (gunakan format 62...)
      color: "text-green-500 bg-green-500/10 border-green-500/20",
    },
    {
      name: "LinkedIn / Web",
      icon: Link01Icon,
      href: "https://soso-creative.web.app/", // Opsional: Isi dengan link profil Anda
      color: "text-primary bg-primary/10 border-primary/20",
    }
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            transition={{ duration: 0.2, staggerChildren: 0.1 }}
            className="flex flex-col gap-3 mb-2"
          >
            {contactLinks.map((link, idx) => (
              <motion.a
                key={idx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: idx * 0.05 }}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl border backdrop-blur-md shadow-lg transition-transform hover:scale-105 ${link.color}`}
              >
                <span className="text-sm font-medium">{link.name}</span>
                <div className="size-6 flex items-center justify-center">
                  <HugeiconsIcon icon={link.icon} size={18} strokeWidth={2.5} />
                </div>
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="size-14 rounded-full bg-primary text-primary-foreground shadow-[0_0_20px_-5px_var(--color-primary)] flex items-center justify-center transition-colors hover:bg-primary/90"
      >
        <motion.div
          initial={false}
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <HugeiconsIcon 
            icon={isOpen ? Cancel01Icon : Mail01Icon} 
            size={24} 
            strokeWidth={2} 
          />
        </motion.div>
      </motion.button>
    </div>
  );
}