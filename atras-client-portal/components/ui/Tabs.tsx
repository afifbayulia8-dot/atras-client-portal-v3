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
    <div className={cn("scrollbar-thin flex gap-1 overflow-x-auto border-b border-slate-200", className)}>
      {tabs.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={cn(
              "relative flex shrink-0 items-center gap-1.5 px-3 pb-2.5 pt-2 text-sm font-medium transition-colors active:scale-[0.98]",
              active ? "text-brand-800" : "text-slate-500 hover:text-slate-800"
            )}
          >
            {t.label}
            {typeof t.count === "number" && (
              <span className={cn("rounded-full px-1.5 text-[10px] font-semibold tabular-nums", active ? "bg-brand-100 text-brand-800" : "bg-slate-100 text-slate-500")}>
                {t.count}
              </span>
            )}
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-brand-800"
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            )}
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
              active ? "text-white" : "text-slate-600 hover:bg-slate-100"
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-full bg-brand-800"
                transition={{ type: "spring", stiffness: 500, damping: 36 }}
              />
            )}
            <span className="relative flex items-center gap-1">
              {t.label}
              {typeof t.count === "number" && <span className={cn("tabular-nums", active ? "text-brand-100" : "text-slate-400")}>{t.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
