"use client";

import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const TONES = [
  "bg-brand-50 text-brand-800 ring-brand-200",
  "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "bg-amber-50 text-amber-800 ring-amber-200",
  "bg-violet-50 text-violet-700 ring-violet-200",
  "bg-sky-50 text-sky-800 ring-sky-200",
];

/** Small client badge (e.g. "Believe", "BRIN") used in All Clients mode. */
export function ClientTag({ clientId, className }: { clientId: string; className?: string }) {
  const { db, clientShort } = useStore();
  const idx = Math.max(0, db.clients.findIndex((c) => c.id === clientId));
  return (
    <span className={cn("inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset", TONES[idx % TONES.length], className)}>
      {clientShort(clientId)}
    </span>
  );
}
