"use client";

import { motion } from "framer-motion";

/** 180–240ms fade + slide used for route and tab content transitions. */
export function FadeSlide({ children, k, className }: { children: React.ReactNode; k?: string; className?: string }) {
  return (
    <motion.div
      key={k}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
