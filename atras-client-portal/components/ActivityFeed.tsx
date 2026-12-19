"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Camera, ClipboardList, FileText, FolderKanban, MessageSquare, Package, Receipt, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { Activity, ActivityCategory } from "@/lib/types";
import { useStore } from "@/lib/store";
import { cn, fmtWIB } from "@/lib/utils";
import { ClientTag } from "./ClientTag";
import { ChipTabs } from "./ui/Tabs";
import { Empty } from "./ui/Empty";

const ICONS: Record<ActivityCategory, React.ComponentType<{ className?: string }>> = {
  Indent: Package,
  Permits: ShieldCheck,
  Photos: Camera,
  Documents: FileText,
  Commercials: Receipt,
  Comments: MessageSquare,
  RFQs: ClipboardList,
  Projects: FolderKanban,
};

const FILTERS = ["All", "Indent", "Permits", "Photos", "Documents", "Commercials", "Comments", "RFQs"] as const;
type F = (typeof FILTERS)[number];

export function ActivityFeed({ items, showProject = true, limit, layoutId = "act-filter" }: { items: Activity[]; showProject?: boolean; limit?: number; layoutId?: string }) {
  const router = useRouter();
  const { db, isAdmin, activeClientId } = useStore();
  const showClient = isAdmin && activeClientId === "all";
  const [filter, setFilter] = useState<F>("All");
  const [showAll, setShowAll] = useState(false);
  const filtered = useMemo(() => (filter === "All" ? items : items.filter((a) => a.category === filter)), [items, filter]);
  const visible = limit && !showAll ? filtered.slice(0, limit) : filtered;
  const projName = (id: string | null) => db.projects.find((p) => p.id === id)?.name;

  return (
    <div>
      <ChipTabs
        layoutId={layoutId}
        value={filter}
        onChange={setFilter}
        tabs={FILTERS.map((f) => ({ id: f, label: f, count: f === "All" ? undefined : items.filter((a) => a.category === f).length || undefined }))}
        className="mb-3"
      />
      {visible.length === 0 ? (
        <Empty title="No activity yet" hint="Updates, uploads and comments will appear here with exact timestamps." />
      ) : (
        <ol className="relative space-y-1">
          <AnimatePresence initial={false}>
            {visible.map((a) => {
              const Icon = ICONS[a.category] ?? FolderKanban;
              return (
                <motion.li
                  key={a.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                >
                  <button
                    onClick={() => router.push(a.targetUrl)}
                    className="group flex w-full items-start gap-3 rounded-lg px-2.5 py-2.5 text-left transition hover:bg-slate-50 active:scale-[0.99]"
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                        a.actorRole === "super_admin" ? "bg-brand-50 text-brand-800" : "bg-amber-50 text-amber-700"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        {showClient && a.clientId && <ClientTag clientId={a.clientId} />}
                        <span className="text-sm font-medium text-slate-800">{a.actionLabel}</span>
                        <span className="font-mono text-[11px] text-slate-400">{fmtWIB(a.timestamp)}</span>
                      </span>
                      <span className="block text-xs text-slate-500">{a.description}</span>
                      <span className="mt-0.5 block text-[11px] text-slate-400">
                        by {a.actorName}
                        {showProject && projName(a.projectId) ? ` · ${projName(a.projectId)}` : ""}
                      </span>
                    </span>
                    <span className="mt-1 text-xs text-brand-700 opacity-0 transition group-hover:opacity-100">Open →</span>
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>
      )}
      {limit && filtered.length > limit && (
        <button onClick={() => setShowAll((s) => !s)} className="btn btn-ghost btn-sm mt-2 w-full">
          {showAll ? "Show less" : `Show all ${filtered.length} entries`}
        </button>
      )}
    </div>
  );
}
