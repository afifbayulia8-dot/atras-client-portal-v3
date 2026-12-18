"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, ClipboardList, FolderKanban, Package, Plus, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ActivityFeed } from "@/components/ActivityFeed";
import { PageHeader } from "@/components/PageHeader";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectFormModal } from "@/components/ProjectFormModal";
import { Empty } from "@/components/ui/Empty";
import { Progress } from "@/components/ui/Progress";
import { useScopedActivity, useStore } from "@/lib/store";
import { idr, todayISODate } from "@/lib/utils";

function Kpi({
  icon: Icon,
  label,
  value,
  sub,
  onClick,
  children,
  i,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
  sub: React.ReactNode;
  onClick: () => void;
  children?: React.ReactNode;
  i: number;
}) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.05, duration: 0.24 }}
      onClick={onClick}
      className="card card-hover group flex flex-col p-4 text-left"
    >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span className="rounded-md bg-brand-50 p-1.5 text-brand-800">
            <Icon className="h-3.5 w-3.5" />
          </span>
          {label}
        </span>
        <ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover:text-brand-700" />
      </div>
      <div className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">{value}</div>
      <div className="mt-0.5 text-xs text-slate-500">{sub}</div>
      {children && <div className="mt-3">{children}</div>}
    </motion.button>
  );
}

export default function DashboardPage() {
  const { db, user, isAdmin, projects, projectProgress, activeClientId, clientName } = useStore();
  const router = useRouter();
  const activity = useScopedActivity();
  const [newOpen, setNewOpen] = useState(false);

  const stats = useMemo(() => {
    const ids = new Set(projects.map((p) => p.id));
    const active = projects.filter((p) => p.status !== "Completed" && p.status !== "Archived");
    const overall = projects.length ? Math.round(projects.reduce((s, p) => s + projectProgress(p.id), 0) / projects.length) : 0;
    const items = db.indentItems.filter((i) => ids.has(i.projectId));
    const delivered = items.filter((i) => i.status === "Delivered" || i.status === "Installed").length;
    const permits = db.permits.filter((p) => ids.has(p.projectId));
    const today = todayISODate();
    const activePermits = permits.filter((p) => p.status === "Approved" && p.validUntil >= today).length;
    const pendingPermits = permits.filter((p) => p.status === "Draft" || p.status === "Submitted").length;
    const rfqs = db.rfqs.filter((r) => (activeClientId === "all" ? isAdmin : r.clientId === activeClientId));
    const pendingRFQ = rfqs.filter((r) => r.status === "Submitted" || r.status === "Under Review").length;
    const com = db.commercials.filter((c) => ids.has(c.projectId));
    const openQuotes = com.filter((c) => c.kind === "quotation" && (c.validity === "Active" || c.validity === "7-day lock")).length;
    const poTotal = com.filter((c) => c.kind === "po").reduce((s, c) => s + c.amount, 0);
    const paid = com
      .filter((c) => c.kind === "invoice" && (c.paymentTerm === "100% Paid" || c.paymentTerm === "50% DP Paid"))
      .reduce((s, c) => s + c.amount, 0);
    return {
      active: active.length,
      overall,
      delivered,
      totalItems: items.length,
      activePermits,
      pendingPermits,
      pendingRFQ,
      openQuotes,
      paid,
      outstanding: Math.max(0, poTotal - paid),
    };
  }, [db, projects, projectProgress, activeClientId, isAdmin]);

  const focus = projects.find((p) => p.status === "In Progress") ?? projects[0];
  const goTab = (tab: string) => (focus ? router.push(`/projects/${focus.id}?tab=${tab}`) : router.push("/projects"));
  const scopeName = activeClientId === "all" ? "All Clients" : clientName(activeClientId);

  return (
    <div>
      <PageHeader
        eyebrow={scopeName}
        title={`Hello, ${user?.name.split(" ")[0]}`}
        subtitle="Here's the latest on your projects with PT. Atras Teknologi Inovatif."
        actions={
          isAdmin && (
            <button onClick={() => setNewOpen(true)} className="btn btn-primary">
              <Plus className="h-4 w-4" /> New Project
            </button>
          )
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi i={0} icon={FolderKanban} label="Active Projects" value={stats.active} sub={`Overall completion ${stats.overall}%`} onClick={() => router.push("/projects")}>
          <Progress value={stats.overall} />
        </Kpi>
        <Kpi
          i={1}
          icon={Package}
          label="Indent Items"
          value={
            <>
              {stats.delivered}
              <span className="text-base font-medium text-slate-400"> / {stats.totalItems}</span>
            </>
          }
          sub={`${stats.totalItems - stats.delivered} pending delivery`}
          onClick={() => goTab("indent-items")}
        >
          <Progress value={stats.totalItems ? (stats.delivered / stats.totalItems) * 100 : 0} />
        </Kpi>
        <Kpi i={2} icon={ShieldCheck} label="Permits" value={stats.activePermits} sub={`Active · ${stats.pendingPermits} pending approval`} onClick={() => goTab("permits")} />
        <Kpi
          i={3}
          icon={ClipboardList}
          label="Quotations & Payments"
          value={stats.pendingRFQ + stats.openQuotes}
          sub={
            <>
              Pending RFQ/quotes · Paid {idr(stats.paid)}
              <br />
              Outstanding {idr(stats.outstanding)}
            </>
          }
          onClick={() => (isAdmin || stats.pendingRFQ ? router.push("/request-quotation") : goTab("commercials"))}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="card p-4 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Recent Activity</h2>
              <p className="text-xs text-slate-500">Timestamped log of every update, upload and comment (WIB).</p>
            </div>
          </div>
          <ActivityFeed items={activity} limit={10} layoutId="dash-activity" />
        </section>

        <section className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Projects</h2>
            <div className="flex items-center gap-2">
              {isAdmin && (
                <button onClick={() => setNewOpen(true)} className="btn btn-secondary btn-sm">
                  <Plus className="h-3.5 w-3.5" /> New Project
                </button>
              )}
              <Link href="/projects" className="btn btn-ghost btn-sm">View all</Link>
            </div>
          </div>
          <div className="grid gap-3">
            {projects.length === 0 && <Empty title="No projects yet" hint={isAdmin ? "Create the first project for this client." : "Your projects will appear here."} />}
            {projects.slice(0, 4).map((p) => (
              <ProjectCard key={p.id} project={p} showClient={activeClientId === "all"} />
            ))}
          </div>
        </section>
      </div>

      <ProjectFormModal open={newOpen} onClose={() => setNewOpen(false)} />
    </div>
  );
}
