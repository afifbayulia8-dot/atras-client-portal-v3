"use client";

import { ArrowRight, Camera, FileCheck2, LineChart, Receipt } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Beams } from "@/components/Beams";
import { INTRO_MS, IntroSplash } from "@/components/IntroSplash";
import { Wordmark } from "@/components/Logo";
import { useStore } from "@/lib/store";

const FEATURES = [
  { icon: LineChart, title: "Live progress", text: "Phases, milestones & completion" },
  { icon: FileCheck2, title: "Permits & documents", text: "Approvals, certifications, BAST" },
  { icon: Camera, title: "Photo documentation", text: "Before, progress & finished" },
  { icon: Receipt, title: "Commercials", text: "Quotations, POs & invoices" },
];

/**
 * Entry gate. Rendered on the server (no useSearchParams / no waiting for the
 * store), so the page and the "Track your project" link are in the very first
 * HTML Safari receives. The CTA is a real <a href="/login"> — it works even
 * before JavaScript has finished loading.
 */
function Gate() {
  return (
    <div className="relative flex min-h-[100svh] flex-col overflow-hidden bg-night text-white">
      <Beams />

      <header className="relative z-10 mx-auto flex h-28 w-full max-w-6xl items-center px-6 short:h-16">
        <Wordmark tone="white" className="!h-16 short:!h-10" />
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-12 short:py-4">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">Client Portal</p>
        <h1 className="max-w-3xl text-4xl short:text-3xl font-extrabold leading-[1.06] tracking-[-.04em] sm:text-6xl">
          Every phase of your project, <span className="bg-gradient-to-r from-sky-300 to-white bg-clip-text text-transparent">in one place.</span>
        </h1>
        <div className="mt-9 short:mt-5">
          <Link
            href="/login"
            prefetch
            className="group relative inline-flex h-12 items-center gap-2 overflow-hidden rounded-xl bg-white px-6 text-sm font-bold text-ink shadow-[0_10px_40px_-8px_rgba(125,211,252,0.55)] transition hover:-translate-y-0.5 hover:bg-brand-50 active:scale-[0.98]"
          >
            Track your project
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 short:mt-8">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,.08)] transition hover:border-sky-300/30 hover:bg-white/[0.08] sm:backdrop-blur-md"
            >
              <span className="inline-flex rounded-lg bg-sky-300/10 p-2 text-sky-300 ring-1 ring-inset ring-sky-300/20">
                <f.icon className="h-4 w-4" />
              </span>
              <div className="mt-3 text-sm font-semibold">{f.title}</div>
              <div className="text-xs text-white/55">{f.text}</div>
            </div>
          ))}
        </div>
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-6 text-[11px] text-white/40">
        © {new Date().getFullYear()} PT. Atras Teknologi Inovatif · System Integrator since 2020 · Jakarta
      </footer>
    </div>
  );
}

export default function Home() {
  const { ready, user } = useStore();
  const router = useRouter();
  const [introGone, setIntroGone] = useState(false);

  // Remove the (already CSS-faded) intro from the DOM once it has finished.
  useEffect(() => {
    const t = setTimeout(() => setIntroGone(true), INTRO_MS + 450);
    return () => clearTimeout(t);
  }, []);

  // Signed-in users skip the gate (unless /?intro=1 asks to replay it).
  useEffect(() => {
    if (!ready || !user) return;
    if (new URLSearchParams(window.location.search).get("intro") === "1") return;
    router.replace("/dashboard");
  }, [ready, user, router]);

  return (
    <>
      <Gate />
      {!introGone && <IntroSplash onSkip={() => setIntroGone(true)} />}
    </>
  );
}
