"use client";

import { motion } from "framer-motion";
import { Bell, Building2, Check, ChevronDown, Layers, LogOut, RotateCcw } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useScopedActivity, useStore } from "@/lib/store";
import { cn, relTime } from "@/lib/utils";
import { LogoMark } from "./Logo";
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
              "relative flex shrink-0 items-center gap-1.5 px-3 text-[13px] font-medium transition-colors active:scale-[0.98]",
              active ? "text-brand-900" : "text-slate-500 hover:text-slate-800"
            )}
          >
            {t.label}
            {t.href === "/request-quotation" && isAdmin && pendingRFQ > 0 && (
              <span className="rounded-full bg-brand-800 px-1.5 text-[10px] font-semibold leading-4 text-white tabular-nums">{pendingRFQ}</span>
            )}
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-brand-800"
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
      <span className="hidden max-w-[240px] items-center gap-1.5 truncate rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 sm:inline-flex">
        <Building2 className="h-3.5 w-3.5 text-brand-700" />
        <span className="truncate">{label}</span>
      </span>
    );
  }
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex max-w-[240px] items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-900 transition hover:bg-brand-100 active:scale-[0.97]"
      >
        {activeClientId === "all" ? <Layers className="h-3.5 w-3.5" /> : <Building2 className="h-3.5 w-3.5" />}
        <span className="truncate">{label}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
      </button>
      <Dropdown open={open} onClose={() => setOpen(false)} className="w-72 p-1.5">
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
        className="relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 active:scale-95"
        aria-label="Notifications"
      >
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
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
        <div className="max-h-96 overflow-y-auto">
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
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-3 px-4 sm:px-6">
        <Link href="/dashboard" className="flex shrink-0 items-center gap-2 transition active:scale-[0.97]">
          <LogoMark className="h-7 w-7" />
          <span className="hidden text-[13px] font-bold tracking-[0.12em] text-brand-900 lg:inline">PT. ATRAS</span>
        </Link>
        <span className="hidden h-5 w-px bg-slate-200 sm:block" />
        <ClientSwitcher />
        <div className="hidden h-full flex-1 justify-center md:flex">
          <NavTabs layoutId="topnav-desktop" />
        </div>
        <div className="flex-1 md:hidden" />
        <div className="flex shrink-0 items-center gap-1">
          {isAdmin && (
            <>
              <button
                onClick={() => setConfirmReset(true)}
                className="hidden rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 active:scale-95 lg:block"
                title="Reset demo data"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <span className="hidden rounded-full bg-brand-900 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white sm:inline">
                Admin Mode
              </span>
            </>
          )}
          <NotificationBell />
          <div className="ml-1 hidden text-right leading-tight xl:block">
            <div className="text-xs font-medium text-slate-700">{user?.name}</div>
            <div className="text-[10px] text-slate-400">{isAdmin ? "Super Admin" : "Client"}</div>
          </div>
          <button
            onClick={() => {
              logout();
              router.replace("/login");
            }}
            className="btn btn-ghost btn-sm ml-1"
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
      <div className="h-10 border-t border-slate-100 px-2 md:hidden">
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
