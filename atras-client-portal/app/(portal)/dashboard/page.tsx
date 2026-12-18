"use client";

import { motion } from "framer-motion";
import { ClipboardList, FolderKanban, Package, Plus, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ActivityFeed } from "@/components/ActivityFeed";
import { Equalizer } from "@/components/Beams";
import { CountUp, ProgressRing } from "@/components/ProgressRing";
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
      <div className="flex items-start justify-between gap-2">
        <span className="text-sm font-semibold text-slate-500">{label}</span>
        <span className="tint grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110">
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>
      <div className="-mt-2 text-[26px] font-bold leading-tight tracking-tight text-ink tabular-nums">{value}</div>
      <div className="mt-1 text-xs text-slate-500">{sub}</div>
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
      <motion.section
        initial={{ opacity: 0, y: 18, scale: 0.985, filter: "blur(5px)" }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative isolate mb-5 flex min-h-[230px] flex-wrap items-end justify-between gap-6 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 px-5 py-6 text-white shadow-[0_30px_70px_-30px_rgba(10,31,92,.8)] sm:px-7 sm:py-7 lg:px-8"
      >
        <Equalizer className="-z-10" />
        <div className="min-w-0">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-300" /> {isAdmin ? "Admin workspace" : "Client workspace"}
          </p>
          <h1 className="text-[clamp(1.8rem,4vw,2.8rem)] font-extrabold leading-tight tracking-[-.03em]">{scopeName}</h1>
          <p className="mt-2 max-w-md text-[15px] text-blue-100">
            Welcome back, {user?.name.split(" ")[0]}. {stats.active} active project{stats.active === 1 ? "" : "s"} with PT. Atras Teknologi Inovatif.
          </p>
          {isAdmin && (
            <button onClick={() => setNewOpen(true)} className="btn mt-5 bg-white text-ink shadow-[0_10px_26px_-10px_rgba(0,0,0,.5)] hover:-translate-y-0.5">
              <Plus className="h-4 w-4" /> New Project
            </button>
          )}
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
          <ProgressRing value={stats.overall} />
          <div>
            <p className="font-semibold">Overall progress</p>
            <p className="mt-1 text-sm text-blue-100">Across {projects.length} project{projects.length === 1 ? "" : "s"}</p>
          </div>
        </div>
      </motion.section>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi i={0} icon={FolderKanban} label="Active Projects" value={<CountUp value={stats.active} />} sub={`Overall completion ${stats.overall}%`} onClick={() => router.push("/projects")}>
          <Progress value={stats.overall} />
        </Kpi>
        <Kpi
          i={1}
          icon={Package}
          label="Indent Items"
          value={
            <>
              <CountUp value={stats.delivered} />
              <span className="text-base font-medium text-slate-400"> / {stats.totalItems}</span>
            </>
          }
          sub={`${stats.totalItems - stats.delivered} pending delivery`}
          onClick={() => goTab("indent-items")}
        >
          <Progress value={stats.totalItems ? (stats.delivered / stats.totalItems) * 100 : 0} />
        </Kpi>
        <Kpi i={2} icon={ShieldCheck} label="Permits" value={<CountUp value={stats.activePermits} />} sub={`Active · ${stats.pendingPermits} pending approval`} onClick={() => goTab("permits")} />
        <Kpi
          i={3}
          icon={ClipboardList}
          label="Quotations & Payments"
          value={<CountUp value={stats.pendingRFQ + stats.openQuotes} />}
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
        <section className="card p-5 sm:p-6 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-ink">Recent Activity</h2>
              <p className="text-xs text-slate-500">Timestamped log of every update, upload and comment (WIB).</p>
            </div>
          </div>
          <ActivityFeed items={activity} limit={10} layoutId="dash-activity" />
        </section>

        <section className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight text-ink">Your projects</h2>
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
