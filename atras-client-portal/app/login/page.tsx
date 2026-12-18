"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, PlayCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Beams } from "@/components/Beams";
import { BrandLogo } from "@/components/Logo";
import { useToast } from "@/components/ui/Toast";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const { login, user, ready } = useStore();
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shakeKey, setShakeKey] = useState(0);
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [resetEmail, setResetEmail] = useState("");

  useEffect(() => {
    if (ready && user) router.replace("/dashboard");
  }, [ready, user, router]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setTimeout(() => {
      const u = login(email, password);
      setLoading(false);
      if (!u) {
        setError("Invalid email or password");
        setShakeKey((k) => k + 1);
        return;
      }
      toast(`Welcome back, ${u.name}`, "success");
      router.replace("/dashboard");
    }, 550);
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-night text-white">
      <Beams />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-6 py-10 lg:grid-cols-[1.1fr_420px]">
        {/* Brand side */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="hidden lg:block">
          <BrandLogo tone="white" className="w-56" />
          <p className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-300" /> PT Atras Client Portal
          </p>
          <h1 className="mt-4 max-w-lg text-[clamp(2rem,3.6vw,3rem)] font-extrabold leading-[1.06] tracking-[-.04em]">
            Transparent delivery, <span className="bg-gradient-to-r from-sky-300 to-white bg-clip-text text-transparent">from assessment to handover.</span>
          </h1>
          <p className="mt-4 max-w-md text-[15px] text-blue-100/75">Progress, permits, site photos, documents and commercials for every project with PT. Atras Teknologi Inovatif.</p>
        </motion.div>

        {/* Form side */}
        <motion.div initial={{ opacity: 0, y: 18, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.55, delay: 0.05, ease: [0.22, 1, 0.36, 1] }} className="mx-auto w-full max-w-sm lg:max-w-none">
          <div className="mb-7 flex justify-center lg:hidden">
            <BrandLogo tone="white" className="w-48" />
          </div>
          <div
            key={shakeKey}
            style={{ background: "linear-gradient(145deg, rgba(255,255,255,.97), rgba(255,255,255,.9))" }}
            className={cn("glass overflow-hidden rounded-3xl text-ink shadow-[0_30px_90px_-20px_rgba(0,0,0,.6)]", shakeKey > 0 && "animate-shake")}
          >
            <div className="h-1 bg-gradient-to-r from-brand-900 via-brand-700 to-sky-300" />
            <div className="px-7 pb-7 pt-6">
            <AnimatePresence mode="wait" initial={false}>
              {mode === "login" ? (
                <motion.form
                  key="login"
                  onSubmit={submit}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[.18em] text-brand-700">PT Atras Teknologi Inovatif</p>
                    <h2 className="mt-1 text-2xl font-extrabold tracking-[-.03em] text-ink">Sign in</h2>
                    <p className="text-xs text-slate-500">Track your projects with PT. Atras Teknologi Inovatif.</p>
                  </div>
                  <label className="block">
                    <span className="label">Email</span>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={cn("input pl-9", error && "border-red-300")}
                        placeholder="name@company.com"
                      />
                    </div>
                  </label>
                  <label className="block">
                    <span className="label">Password</span>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type={show ? "text" : "password"}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={cn("input pl-9 pr-9", error && "border-red-300")}
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition hover:text-slate-600 active:scale-90"
                        aria-label={show ? "Hide password" : "Show password"}
                      >
                        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </label>
                  <AnimatePresence>
                    {error && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-xs font-medium text-red-600"
                      >
                        {error}
                      </motion.p>
                    )}
                  </AnimatePresence>
                  <button type="submit" disabled={loading} className="btn btn-primary h-11 w-full">
                    {loading ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    ) : (
                      "Sign In"
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setResetEmail(email);
                    }}
                    className="block w-full text-center text-xs font-medium text-brand-700 transition hover:text-brand-900 active:scale-[0.98]"
                  >
                    Forgot password?
                  </button>
                </motion.form>
              ) : (
                <motion.form
                  key="forgot"
                  onSubmit={(e) => {
                    e.preventDefault();
                    toast(`If ${resetEmail} is registered, a reset link has been sent.`, "info");
                    setMode("login");
                  }}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div>
                    <h2 className="text-2xl font-extrabold tracking-[-.03em] text-ink">Reset password</h2>
                    <p className="text-xs text-slate-500">Enter your email and we&apos;ll send a reset link.</p>
                  </div>
                  <label className="block">
                    <span className="label">Email</span>
                    <input type="email" required value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} className="input" placeholder="name@company.com" />
                  </label>
                  <button type="submit" className="btn btn-primary h-11 w-full">Send reset link</button>
                  <button type="button" onClick={() => setMode("login")} className="btn btn-ghost w-full">
                    <ArrowLeft className="h-4 w-4" /> Back to sign in
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
          <div className="mt-5 flex items-center justify-between text-[11px] text-white/45">
            <span>© {new Date().getFullYear()} PT. Atras Teknologi Inovatif</span>
            <Link href="/?intro=1" className="inline-flex items-center gap-1 font-medium text-white/70 transition hover:text-white active:scale-[0.98]">
              <PlayCircle className="h-3.5 w-3.5" /> Replay Intro
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
