"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface TabDef<T extends string> {
  id: T;
  label: React.ReactNode;
  count?: number;
}

/** Underline tabs with a shared-element sliding indicator. */
export function UnderlineTabs<T extends string>({
  tabs,
  value,
  onChange,
  layoutId,
  className,
}: {
  tabs: TabDef<T>[];
  value: T;
  onChange: (v: T) => void;
  layoutId: string;
  className?: string;
}) {
  return (
    <div role="tablist" className={cn("glass noscroll flex gap-1 overflow-x-auto rounded-2xl p-1.5", className)}>
      {tabs.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            className={cn(
              "relative flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold whitespace-nowrap transition-colors duration-300 active:scale-[0.98]",
              active ? "text-white" : "text-slate-600 hover:text-ink"
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-brand-900 to-brand-700 shadow-[0_8px_20px_-8px_rgba(10,31,92,.8)]"
                transition={{ type: "spring", stiffness: 420, damping: 30 }}
              />
            )}
            <span className="relative flex items-center gap-1.5">{t.label}
            {typeof t.count === "number" && (
              <span className={cn("relative rounded-full px-1.5 text-[10px] font-bold tabular-nums", active ? "bg-white/20 text-white" : "bg-brand-50 text-brand-700")}>
                {t.count}
              </span>
            )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Pill/chip segmented filter with sliding background. */
export function ChipTabs<T extends string>({
  tabs,
  value,
  onChange,
  layoutId,
  className,
}: {
  tabs: TabDef<T>[];
  value: T;
  onChange: (v: T) => void;
  layoutId: string;
  className?: string;
}) {
  return (
    <div className={cn("scrollbar-thin flex flex-wrap gap-1", className)}>
      {tabs.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={cn(
              "relative rounded-full px-3 py-1 text-xs font-medium transition-colors active:scale-[0.96]",
              active ? "text-white" : "text-slate-600 hover:bg-brand-50 hover:text-ink"
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-full bg-gradient-to-r from-brand-900 to-brand-700 shadow-[0_6px_16px_-6px_rgba(10,31,92,.7)]"
                transition={{ type: "spring", stiffness: 500, damping: 36 }}
              />
            )}
            <span className="relative flex items-center gap-1">
              {t.label}
              {typeof t.count === "number" && <span className={cn("tabular-nums", active ? "text-blue-100" : "text-slate-400")}>{t.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
