import { cn } from "@/lib/utils";

const TONES: Record<string, string> = {
  slate: "bg-slate-100 text-slate-600 ring-slate-200",
  blue: "bg-brand-50 text-brand-800 ring-brand-200",
  sky: "bg-sky-100 text-sky-900 ring-sky-300/70",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  red: "bg-red-50 text-red-700 ring-red-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  cyan: "bg-cyan-50 text-cyan-700 ring-cyan-200",
  navy: "bg-ink text-white ring-ink",
};

const STATUS_TONE: Record<string, keyof typeof TONES> = {
  // project
  Planning: "slate",
  "In Progress": "navy",
  "On Hold": "amber",
  Completed: "green",
  Archived: "slate",
  // phase
  "Not Started": "slate",
  Blocked: "red",
  // indent
  Indented: "slate",
  "In Transit": "sky",
  Staging: "violet",
  Delivered: "cyan",
  Installed: "green",
  // permits
  Draft: "slate",
  Submitted: "sky",
  Approved: "green",
  Expired: "red",
  Rejected: "red",
  // commercials
  Active: "blue",
  "7-day lock": "amber",
  Closed: "slate",
  "100% Paid": "green",
  "50% DP Paid": "blue",
  Unpaid: "amber",
  Overdue: "red",
  "N/A": "slate",
  // rfq
  "Under Review": "violet",
  Quoted: "blue",
  Declined: "red",
  Standard: "slate",
  Urgent: "red",
  // tiers
  "Tier 1": "navy",
  "Tier 2": "blue",
};

export function Badge({ children, tone = "slate", className }: { children: React.ReactNode; tone?: keyof typeof TONES; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset", TONES[tone], className)}>
      {children}
    </span>
  );
}

export function StatusPill({ status, className }: { status: string; className?: string }) {
  const tone = STATUS_TONE[status] ?? "slate";
  return (
    <Badge tone={tone} className={className}>
      <span className={cn("h-1.5 w-1.5 rounded-full", tone === "navy" ? "bg-white/80" : "bg-current opacity-70")} />
      {status}
    </Badge>
  );
}
