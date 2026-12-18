"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Camera, FileCheck2, LineChart, Receipt } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { IntroSplash } from "@/components/IntroSplash";
import { Beams } from "@/components/Beams";
import { Wordmark } from "@/components/Logo";
import { useStore } from "@/lib/store";

const FEATURES = [
  { icon: LineChart, title: "Live progress", text: "Phases, milestones & completion" },
  { icon: FileCheck2, title: "Permits & documents", text: "Approvals, certifications, BAST" },
  { icon: Camera, title: "Photo documentation", text: "Before, progress & finished" },
  { icon: Receipt, title: "Commercials", text: "Quotations, POs & invoices" },
];

function Gate() {
  const router = useRouter();
  return (
    <motion.div
      key="gate"
      className="relative flex min-h-screen flex-col overflow-hidden bg-night text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Beams />

      <header className="relative z-10 mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <Wordmark tone="white" className="h-7" />
        <Link href="/login" className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/80 backdrop-blur transition hover:bg-white/10 hover:text-white active:scale-[0.98]">
          Sign in
        </Link>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-12">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-300 backdrop-blur"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-sky-300" /> PT Atras Client Portal
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl text-4xl font-extrabold leading-[1.06] tracking-[-.04em] sm:text-6xl"
        >
          Every phase of your project, <span className="bg-gradient-to-r from-sky-300 to-white bg-clip-text text-transparent">in one place.</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.26, duration: 0.5 }}
          className="mt-5 max-w-xl text-base leading-relaxed text-white/65"
        >
          Follow progress, permits, site photos, documents and commercials from PT. Atras Teknologi Inovatif — updated as the work happens.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.34, duration: 0.5 }} className="mt-9">
          <button
            onClick={() => router.push("/login")}
            className="group relative inline-flex h-12 items-center gap-2 overflow-hidden rounded-xl bg-white px-6 text-sm font-bold text-ink shadow-[0_10px_40px_-8px_rgba(125,211,252,0.55)] transition hover:-translate-y-0.5 hover:bg-brand-50 active:scale-[0.98]"
          >
            Track your project
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </motion.div>

        <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.42 + i * 0.06, duration: 0.45 }}
              className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,.08)] backdrop-blur-md transition hover:border-sky-300/30 hover:bg-white/[0.08]"
            >
              <span className="inline-flex rounded-lg bg-sky-300/10 p-2 text-sky-300 ring-1 ring-inset ring-sky-300/20">
                <f.icon className="h-4 w-4" />
              </span>
              <div className="mt-3 text-sm font-semibold">{f.title}</div>
              <div className="text-xs text-white/55">{f.text}</div>
            </motion.div>
          ))}
        </div>
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-6 text-[11px] text-white/40">
        © {new Date().getFullYear()} PT. Atras Teknologi Inovatif · System Integrator since 2020 · Jakarta
      </footer>
    </motion.div>
  );
}

function Entry() {
  const { ready, user } = useStore();
  const router = useRouter();
  const forceIntro = useSearchParams().get("intro") === "1";
  const [phase, setPhase] = useState<"intro" | "gate">("intro");
  const done = useCallback(() => setPhase("gate"), []);

  useEffect(() => {
    if (ready && user && !forceIntro) router.replace("/dashboard");
  }, [ready, user, forceIntro, router]);

  if (!ready || (user && !forceIntro)) return <div className="min-h-screen bg-night" />;

  return (
    <div className="min-h-screen bg-night">
      <AnimatePresence mode="wait">{phase === "intro" ? <IntroSplash key="intro" onDone={done} /> : <Gate key="gate" />}</AnimatePresence>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-night" />}>
      <Entry />
    </Suspense>
  );
}
