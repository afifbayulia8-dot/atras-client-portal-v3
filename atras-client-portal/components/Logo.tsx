import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-7 w-7", className)} aria-hidden>
      <rect width="32" height="32" rx="8" fill="#15338a" />
      <path d="M9 23 16 8l7 15h-3.4L16 15.2 12.4 23z" fill="#fff" />
      <rect x="13.2" y="19" width="5.6" height="2" rx="1" fill="#93b4fd" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <div className="leading-tight">
        <div className="text-[13px] font-bold tracking-[0.14em] text-brand-900">PT ATRAS</div>
        <div className="text-[10px] font-medium tracking-[0.2em] text-slate-500">TEKNOLOGI INOVATIF</div>
      </div>
    </div>
  );
}
