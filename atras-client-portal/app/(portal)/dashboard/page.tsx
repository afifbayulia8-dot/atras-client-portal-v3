"use client";

import { motion } from "framer-motion";
import { ArrowRight, ChevronRight, FileText, Layers, Package, Plus, Receipt } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ActivityFeed } from "@/components/ActivityFeed";
import { PageHeader } from "@/components/PageHeader";
import { CountUp, ProgressRing } from "@/components/ProgressRing";
import { ProjectFormModal } from "@/components/ProjectFormModal";
import { StatusPill } from "@/components/ui/Badge";
import { Empty } from "@/components/ui/Empty";
import { Progress } from "@/components/ui/Progress";
import { useScopedActivity, useStore } from "@/lib/store";
import type { IndentStatus } from "@/lib/types";
import { cn, idr, todayISODate } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;
const rise = (i: number) => ({
  initial: { opacity: 0, y: 18, scale: 0.985, filter: "blur(5px)" },
  animate: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" },
  transition: { duration: 0.7, delay: Math.min(i, 12) * 0.07, ease },
});

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const STEPS = ["In Transit", "Staging", "Delivered", "Installed"];
const stepIndex = (s: IndentStatus) => ({ Indented: 0, "In Transit": 1, Staging: 2, Delivered: 3, Installed: 4 })[s];
const mon = (d: string) => MONTHS[Number(d.slice(5, 7)) - 1];
const day = (d: string) => Number(d.slice(8, 10));

function daysFromToday(date: string) {
  const t = new Date(todayISODate() + "T00:00:00Z").getTime();
  const d = new Date(date + "T00:00:00Z").getTime();
  return Math.round((d - t) / 86400000);
}
const rel = (n: number) => (n === 0 ? "today" : n > 0 ? `in ${n} day${n === 1 ? "" : "s"}` : `${-n} day${n === -1 ? "" : "s"} late`);

/** Delivery steps (V2 <Steps/>). */
function Steps({ filled }: { filled: number }) {
  return (
    <div className="flex gap-1.5" role="img" aria-label={`${filled} of ${STEPS.length} delivery steps complete`}>
      {STEPS.map((s, i) => (
        <motion.span
          key={s}
          className="h-1.5 flex-1 rounded-full"
          initial={{ backgroundColor: "#dbe7ff" }}
          animate={{ backgroundColor: i < filled ? "#1d4ed8" : "#dbe7ff" }}
          transition={{ duration: 0.7, delay: 0.3 + i * 0.12 }}
        />
      ))}
    </div>
  );
}

function Kpi({ i, icon: Icon, label, value, detail, onClick }: { i: number; icon: React.ComponentType<{ className?: string }>; label: string; value: React.ReactNode; detail: React.ReactNode; onClick: () => void }) {
  return (
    <motion.button {...rise(i)} onClick={onClick} className="card card-hover group flex min-h-[108px] items-start justify-between gap-2 p-4 text-left">
      <div className="min-w-0">
        <p className="font-semibold text-slate-500">{label}</p>
        <p className="mt-1 text-[26px] font-bold leading-tight tracking-tight text-ink tabular-nums">{value}</p>
        <div className="mt-1 text-slate-500">{detail}</div>
      </div>
      <span className="tint grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110">
        <Icon className="h-[18px] w-[18px]" />
      </span>
    </motion.button>
  );
}

export default function DashboardPage() {
  const { db, user, isAdmin, projects, projectProgress, activeClientId, clientName } = useStore();
  const router = useRouter();
  const activity = useScopedActivity();
  const [newOpen, setNewOpen] = useState(false);

  const data = useMemo(() => {
    const ids = new Set(projects.map((p) => p.id));
    const active = projects.filter((p) => p.status !== "Completed" && p.status !== "Archived");
    const avg = active.length ? Math.round(active.reduce((s, p) => s + projectProgress(p.id), 0) / active.length) : 0;
    const arrivals = db.indentItems
      .filter((i) => ids.has(i.projectId) && i.status !== "Delivered" && i.status !== "Installed")
      .sort((a, b) => (a.eta || "9999").localeCompare(b.eta || "9999"));
    const com = db.commercials.filter((c) => ids.has(c.projectId));
    const openQuotes = com.filter((c) => c.kind === "quotation" && (c.validity === "Active" || c.validity === "7-day lock")).length;
    const pendingRFQ = db.rfqs.filter(
      (r) => (activeClientId === "all" ? isAdmin : r.clientId === activeClientId) && (r.status === "Submitted" || r.status === "Under Review")
    ).length;
    // PO total = all POs that are not expired/cancelled (Active + Closed/fulfilled)
    const poTotal = com.filter((c) => c.kind === "po" && c.validity !== "Expired").reduce((s, c) => s + c.amount, 0);
    const paid = com.filter((c) => c.kind === "invoice" && (c.paymentTerm === "100% Paid" || c.paymentTerm === "50% DP Paid")).reduce((s, c) => s + c.amount, 0);
    const dueCount = com.filter((c) => c.kind === "invoice" && (c.paymentTerm === "Unpaid" || c.paymentTerm === "Overdue" || c.paymentTerm === "50% DP Paid")).length;
    return { active, avg, arrivals, openQuotes, pendingRFQ, poTotal, paid, outstanding: Math.max(0, poTotal - paid), dueCount };
  }, [db, projects, projectProgress, activeClientId, isAdmin]);

  const scopeName = activeClientId === "all" ? "All Clients" : clientName(activeClientId);
  const focus = data.active[0] ?? projects[0];
  const goTab = (tab: string, pid = focus?.id) => router.push(pid ? `/projects/${pid}?tab=${tab}` : "/projects");
  const firstName = user?.name.split(" ")[0];
  const next = data.arrivals.find((a) => a.eta);

  return (
    <div>
      <PageHeader
        eyebrow="PT. Atras Teknologi Inovatif"
        title="Overview"
        subtitle={`Welcome back, ${firstName}. Here’s where your projects stand today.`}
        actions={
          isAdmin && (
            <button onClick={() => setNewOpen(true)} className="btn btn-primary">
              <Plus className="h-4 w-4" /> New Project
            </button>
          )
        }
      />

      {/* Hero — client workspace + average progress */}
      <motion.section
        {...rise(0)}
        className="relative isolate flex min-h-[230px] flex-wrap items-end justify-between gap-6 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 px-5 py-6 text-white shadow-[0_30px_70px_-30px_rgba(10,31,92,.8)] sm:px-7 sm:py-7 lg:px-8"
      >
        {/* slow diagonal light sweep (replaces the equalizer bars) */}
        <span aria-hidden className="hero-sweep" />
        <span aria-hidden className="pointer-events-none absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-sky-300/20 blur-[80px]" />
        <div className="min-w-0">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-300" /> {isAdmin ? "Admin workspace" : "Client workspace"}
          </p>
          <h2 className="text-[clamp(1.8rem,4vw,2.8rem)] font-extrabold leading-tight tracking-[-.03em]">{scopeName.replace(/^PT\.?\s*/, "")}</h2>
          <p className="mt-2 max-w-md text-[15px] text-blue-100">
            {data.active.length} active project{data.active.length === 1 ? "" : "s"} with PT. Atras Teknologi Inovatif.
          </p>
        </div>
        <div className="ring-card relative flex items-center gap-4 overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
          <ProgressRing value={data.avg} />
          <div>
            <p className="font-semibold">Average progress</p>
            <p className="mt-1 text-blue-100">Across active projects</p>
          </div>
        </div>
      </motion.section>

      {/* KPI strip */}
      <div className="my-5 grid grid-cols-1 gap-3 min-[440px]:grid-cols-2 xl:grid-cols-4 xl:gap-4">
        <Kpi
          i={1}
          icon={Layers}
          label="Active projects"
          value={<CountUp value={data.active.length} />}
          detail={`${projects.length} project${projects.length === 1 ? "" : "s"} in total`}
          onClick={() => router.push("/projects")}
        />
        <Kpi
          i={2}
          icon={Package}
          label="Items on the way"
          value={<CountUp value={data.arrivals.length} />}
          detail={next?.eta ? `Next arrival ${mon(next.eta)} ${day(next.eta)}` : "Nothing pending"}
          onClick={() => goTab("indent-items", data.arrivals[0]?.projectId)}
        />
        <Kpi
          i={3}
          icon={FileText}
          label="Open quotations"
          value={<CountUp value={data.openQuotes + data.pendingRFQ} />}
          detail="Waiting for a decision"
          onClick={() => (data.pendingRFQ ? router.push("/request-quotation") : goTab("commercials"))}
        />
        <Kpi
          i={4}
          icon={Receipt}
          label="PO TOTAL"
          value={<CountUp value={data.poTotal} format={(n) => idr(Math.round(n))} />}
          detail={
            <span className="mt-1.5 flex flex-col gap-1 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-700" />
                <span className="text-slate-500">Paid:</span>
                <span className="font-semibold text-ink tabular-nums">{idr(data.paid)}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                <span className="text-slate-500">Outstanding:</span>
                <span className="font-semibold text-amber-700 tabular-nums">{idr(data.outstanding)}</span>
              </span>
            </span>
          }
          onClick={() => goTab("commercials")}
        />
      </div>

      {/* Your projects + Upcoming arrivals */}
      <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr]">
        <motion.section {...rise(5)} className="card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-ink">Your projects</h2>
              <p className="mt-1 text-slate-500">Tap a project to see everything inside it.</p>
            </div>
            <Link href="/projects" className="group inline-flex h-10 items-center gap-2 rounded-md px-1 font-semibold text-brand-700 transition hover:text-ink">
              All projects <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          {projects.length === 0 ? (
            <div className="mt-4">
              <Empty title="No projects yet" hint={isAdmin ? "Create the first project for this client." : "Your projects will appear here."} />
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-brand-100">
              {projects.map((p, i) => {
                const pct = projectProgress(p.id);
                return (
                  <motion.li key={p.id} {...rise(i + 6)}>
                    <Link href={`/projects/${p.id}`} className="group block w-full rounded-lg px-1 py-3 text-left transition hover:bg-brand-50/70">
                      <span className="flex items-center justify-between gap-3">
                        <span className="min-w-0">
                          <strong className="block text-ink">{p.name}</strong>
                          <span className="text-slate-500">
                            {[p.poRefs.join(", "), activeClientId === "all" ? clientName(p.clientId) : p.location].filter(Boolean).join(" · ")}
                          </span>
                        </span>
                        <StatusPill status={p.status} />
                      </span>
                      <span className="mt-3 flex items-center gap-3">
                        <Progress value={pct} className="flex-1" />
                        <span className="w-10 text-right font-bold text-ink">{pct}%</span>
                      </span>
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </motion.section>

        <motion.section {...rise(6)} className="card p-5 sm:p-6">
          <h2 className="text-lg font-bold tracking-tight text-ink">Upcoming arrivals</h2>
          <p className="mt-1 text-slate-500">Indent items on their way to you.</p>
          {data.arrivals.length ? (
            <ul className="mt-3 divide-y divide-brand-100">
              {data.arrivals.slice(0, 5).map((a, i) => {
                const n = a.eta ? daysFromToday(a.eta) : null;
                return (
                  <motion.li key={a.id} {...rise(i + 7)}>
                    <Link
                      href={`/projects/${a.projectId}?tab=indent-items&highlight=${a.id}`}
                      className="group flex min-h-16 w-full items-center gap-3 rounded-lg px-1 py-2.5 text-left transition hover:bg-brand-50/70"
                    >
                      <span className="tint grid h-11 w-11 shrink-0 place-items-center rounded-xl text-center leading-none">
                        {a.eta ? (
                          <span>
                            <span className="block text-[10px] font-bold uppercase">
                              {mon(a.eta)} {day(a.eta)}
                            </span>
                            <span className="block text-base font-extrabold">{day(a.eta)}</span>
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold">TBA</span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <strong className="block truncate text-ink">{`${a.brand} ${a.model}`.trim() || a.name}</strong>
                        <span className={cn("text-slate-500", n !== null && n < 0 && "text-amber-700")}>
                          {a.status} · {a.qty}× · {n === null ? "ETA to be confirmed" : rel(n)}
                        </span>
                        <span className="mt-1.5 block max-w-40">
                          <Steps filled={stepIndex(a.status)} />
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-6 text-center text-slate-500">All items have been delivered.</p>
          )}
        </motion.section>
      </div>

      {/* Recent activity (timestamped log) */}
      <motion.section {...rise(8)} className="card mt-4 p-5 sm:p-6">
        <h2 className="text-lg font-bold tracking-tight text-ink">Recent Activity</h2>
        <p className="mb-3 mt-1 text-slate-500">Timestamped log of every update, upload and comment (WIB).</p>
        <ActivityFeed items={activity} limit={8} layoutId="dash-activity" />
      </motion.section>

      <ProjectFormModal open={newOpen} onClose={() => setNewOpen(false)} />
    </div>
  );
}
