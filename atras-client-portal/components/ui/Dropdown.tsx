"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export function Dropdown({
  open,
  onClose,
  children,
  align = "left",
  className,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  align?: "left" | "right";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    // pointerdown (not mousedown): iOS Safari doesn't fire mousedown on non-clickable
    // areas, so tapping outside never closed the menu on phones.
    const h = (e: PointerEvent) => {
      if (ref.current && !ref.current.parentElement?.contains(e.target as Node)) onClose();
    };
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("pointerdown", h);
    window.addEventListener("keydown", k);
    return () => {
      document.removeEventListener("pointerdown", h);
      window.removeEventListener("keydown", k);
    };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: -6, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 520, damping: 34 }}
          className={cn(
            "absolute top-full z-50 mt-2 origin-top rounded-2xl border border-brand-100 bg-white/95 text-ink shadow-pop backdrop-blur-2xl",
            align === "right" ? "right-0" : "left-0",
            className
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
