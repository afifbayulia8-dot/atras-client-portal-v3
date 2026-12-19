"use client";

import { motion } from "framer-motion";
import { Bell, Building2, Check, ChevronDown, Layers, LogOut, RotateCcw } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useScopedActivity, useStore } from "@/lib/store";
import { cn, relTime } from "@/lib/utils";
import { LogoMark, Wordmark } from "./Logo";
import { Dropdown } from "./ui/Dropdown";
import { ConfirmDialog } from "./ui/Modal";

const TABS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/projects", label: "Projects" },
  { href: "/request-quotation", label: "Request Quote" },
  { href: "/client-info", label: "Client Info" },
  { href: "/about", label: "About" },
];

function NavTabs({ layoutId }: { layoutId: string }) {
  const pathname = usePathname();
  const { db, isAdmin, activeClientId } = useStore();
  const pendingRFQ = useMemo(
    () => db.rfqs.filter((r) => r.status === "Submitted" && (activeClientId === "all" || r.clientId === activeClientId)).length,
    [db.rfqs, activeClientId]
  );
  return (
    <nav className="scrollbar-thin flex h-full items-stretch gap-0.5 overflow-x-auto">
      {TABS.map((t) => {
        const active = pathname === t.href || pathname.startsWith(t.href + "/");
        return (
          <Link
            key={t.href}
            href={t.href}
            className={cn(
              "relative flex shrink-0 items-center gap-1.5 px-3.5 text-[13px] font-semibold transition-colors duration-300 active:scale-[0.98]",
              active ? "text-white" : "text-blue-100/70 hover:text-white"
            )}
          >
            {active && (
              <motion.span
                layoutId={`${layoutId}-pill`}
                className="absolute inset-x-0.5 inset-y-2 rounded-xl border border-white/25 bg-white/15 shadow-[0_8px_24px_-8px_rgba(125,180,255,.6)] [@media(hover:hover)]:backdrop-blur"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              />
            )}
            <span className="relative">{t.label}</span>
            {t.href === "/request-quotation" && isAdmin && pendingRFQ > 0 && (
              <span className="relative rounded-full bg-sky-300 px-1.5 text-[10px] font-bold leading-4 text-ink tabular-nums">{pendingRFQ}</span>
            )}
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-x-5 bottom-[7px] h-[2px] rounded-full bg-sky-300"
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function ClientSwitcher() {
  const { isAdmin, clients, activeClientId, setActiveClientId, clientName } = useStore();
  const [open, setOpen] = useState(false);
  const label = activeClientId === "all" ? "All Clients" : clientName(activeClientId);

  if (!isAdmin) {
    return (
      <span className="hidden max-w-[240px] items-center gap-1.5 truncate rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white sm:inline-flex">
        <Building2 className="h-3.5 w-3.5 text-sky-300" />
        <span className="truncate">{label}</span>
      </span>
    );
  }
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-8 max-w-[240px] items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/20 active:scale-[0.97]"
      >
        {activeClientId === "all" ? <Layers className="h-3.5 w-3.5" /> : <Building2 className="h-3.5 w-3.5" />}
        <span className="truncate">{label}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
      </button>
      <Dropdown open={open} onClose={() => setOpen(false)} className="max-h-[calc(100svh-6rem)] w-72 overflow-y-auto overscroll-contain p-1.5">
        <p className="px-2.5 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Switch client</p>
        {[{ id: "all", name: "All Clients" }, ...clients].map((c) => (
          <button
            key={c.id}
            onClick={() => {
              setActiveClientId(c.id);
              setOpen(false);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
          >
            {c.id === "all" ? <Layers className="h-4 w-4 text-slate-400" /> : <Building2 className="h-4 w-4 text-slate-400" />}
            <span className="flex-1 truncate">{c.name}</span>
            {activeClientId === c.id && <Check className="h-4 w-4 text-brand-700" />}
          </button>
        ))}
      </Dropdown>
    </div>
  );
}

function NotificationBell() {
  const { user, lastSeenAt, markSeen, projects } = useStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const activity = useScopedActivity();
  const items = useMemo(() => activity.filter((a) => a.actorName !== user?.name).slice(0, 10), [activity, user]);
  const unread = items.filter((a) => a.timestamp > lastSeenAt).length;
  const projName = (id: string | null) => projects.find((p) => p.id === id)?.name;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="group relative grid h-10 w-10 place-items-center rounded-xl text-blue-100 transition hover:bg-white/10 hover:text-white active:scale-95"
        aria-label="Notifications"
      >
        <Bell className="h-[18px] w-[18px] origin-top transition-transform duration-500 group-hover:rotate-[16deg]" />
        {unread > 0 && (
          <span className="absolute right-2.5 top-2.5 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-300 opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-300" />
          </span>
        )}
      </button>
      <Dropdown open={open} onClose={() => setOpen(false)} align="right" className="w-[340px] overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2.5">
          <span className="text-sm font-semibold text-slate-800">Notifications</span>
          {unread > 0 && (
            <button onClick={markSeen} className="text-xs font-medium text-brand-700 transition hover:text-brand-900 active:scale-95">
              Mark all as read
            </button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto overscroll-contain short:max-h-[calc(100svh-8.5rem)]">
          {items.length === 0 && <p className="px-4 py-8 text-center text-xs text-slate-400">No notifications yet.</p>}
          {items.map((a) => (
            <button
              key={a.id}
              onClick={() => {
                setOpen(false);
                router.push(a.targetUrl);
              }}
              className="flex w-full gap-2.5 border-b border-slate-50 px-3.5 py-2.5 text-left transition hover:bg-slate-50 active:scale-[0.99]"
            >
              <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", a.timestamp > lastSeenAt ? "bg-brand-600" : "bg-transparent")} />
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-semibold text-slate-800">{a.actionLabel}</span>
                <span className="line-clamp-2 block text-xs text-slate-500">{a.description}</span>
                <span className="mt-0.5 block text-[10px] text-slate-400">
                  {projName(a.projectId) ? `${projName(a.projectId)} · ` : ""}
                  {relTime(a.timestamp)}
                </span>
              </span>
            </button>
          ))}
        </div>
      </Dropdown>
    </div>
  );
}

export function TopNav() {
  const { user, isAdmin, logout, resetDemo } = useStore();
  const router = useRouter();
  const [confirmReset, setConfirmReset] = useState(false);
  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-brand-950 via-brand-900 to-[#0c2670] text-white shadow-[0_10px_40px_-20px_rgba(10,31,92,.8)]">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-3 px-4 sm:px-6 short:h-12">
        <Link href="/dashboard" aria-label="Dashboard" className="-m-2 flex shrink-0 items-center gap-2 p-2 transition active:scale-[0.97]">
          <LogoMark tone="white" className="h-7 lg:hidden" />
          <Wordmark tone="white" className="hidden h-6 lg:block" />
        </Link>
        <span className="hidden h-5 w-px bg-white/15 sm:block" />
        <ClientSwitcher />
        <div className="hidden h-full min-w-0 flex-1 justify-center lg:flex">
          <NavTabs layoutId="topnav-desktop" />
        </div>
        <div className="flex-1 lg:hidden" />
        <div className="flex shrink-0 items-center gap-1">
          {isAdmin && (
            <>
              <button
                onClick={() => setConfirmReset(true)}
                className="hidden rounded-xl p-2 text-blue-100/70 transition hover:bg-white/10 hover:text-white active:scale-95 lg:block"
                title="Reset demo data"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <span className="hidden rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink sm:inline">
                Admin Mode
              </span>
            </>
          )}
          <NotificationBell />
          <div className="ml-1 hidden text-right leading-tight xl:block">
            <div className="text-xs font-semibold text-white">{user?.name}</div>
            <div className="text-[10px] text-blue-100/60">{isAdmin ? "Super Admin" : "Client"}</div>
          </div>
          <button
            onClick={() => {
              logout();
              router.replace("/login");
            }}
            className="btn btn-sm ml-1 text-blue-100 hover:bg-white/10 hover:text-white"
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
      <div className="h-11 border-t border-white/10 px-2 lg:hidden short:h-10">
        <NavTabs layoutId="topnav-mobile" />
      </div>
      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetDemo}
        title="Reset demo data?"
        message="All changes made in this browser (projects, uploads, comments, activity) will be replaced with the original sample data."
        confirmLabel="Reset"
      />
    </header>
  );
}
