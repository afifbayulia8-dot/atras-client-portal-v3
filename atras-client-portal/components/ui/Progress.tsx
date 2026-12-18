"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Progress({ value, className, showLabel }: { value: number; className?: string; showLabel?: boolean }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-brand-700 to-brand-500"
          initial={{ width: 0 }}
          animate={{ width: `${v}%` }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      {showLabel && <span className="w-9 text-right text-xs font-semibold tabular-nums text-slate-700">{v}%</span>}
    </div>
  );
}
