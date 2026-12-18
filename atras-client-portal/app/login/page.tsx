"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, PlayCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
    <div className="flex min-h-screen bg-white">
      {/* Brand panel */}
      <aside className="relative hidden w-[46%] max-w-[640px] flex-col justify-between overflow-hidden bg-brand-950 p-10 text-white lg:flex">
        <div className="tech-grid absolute inset-0" />
        <div className="pointer-events-none absolute -left-24 top-1/3 h-[460px] w-[460px] rounded-full bg-accent-500/20 blur-[110px]" />
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            aria-hidden
            className="absolute top-[-10%] h-[120%] border-x border-white/10 bg-gradient-to-b from-white/[0.01] via-white/[0.07] to-white/[0.01] backdrop-blur-[4px]"
            style={{ left: `${58 + i * 11}%`, width: `${5 + i * 2}%`, skewX: -14 }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        ))}
        <BrandLogo tone="white" className="relative w-52" />
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-accent-300">PT Atras Client Portal</p>
          <h2 className="mt-3 max-w-sm text-3xl font-semibold leading-tight tracking-tight">Transparent delivery, from assessment to handover.</h2>
          <p className="mt-3 max-w-sm text-sm text-white/60">Progress, permits, photos, documents and commercials for every ATI project.</p>
        </div>
        <p className="relative text-[11px] text-white/40">System Integrator since 2020 · Jakarta</p>
      </aside>

      {/* Form */}
      <div className="relative flex flex-1 items-center justify-center bg-slate-50 px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-sm"
        >
          <div className="mb-6 flex justify-center lg:hidden">
            <BrandLogo className="w-44" />
          </div>
          <div key={shakeKey} className={cn("card overflow-hidden", shakeKey > 0 && "animate-shake")}>
            <div className="h-1 bg-gradient-to-r from-brand-900 via-brand-700 to-accent-500" />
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
                    <h1 className="text-lg font-semibold text-slate-900">Sign in</h1>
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
                  <button type="submit" disabled={loading} className="btn btn-primary h-10 w-full">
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
                    <h1 className="text-lg font-semibold text-slate-900">Reset password</h1>
                    <p className="text-xs text-slate-500">Enter your email and we&apos;ll send a reset link.</p>
                  </div>
                  <label className="block">
                    <span className="label">Email</span>
                    <input type="email" required value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} className="input" placeholder="name@company.com" />
                  </label>
                  <button type="submit" className="btn btn-primary h-10 w-full">Send reset link</button>
                  <button type="button" onClick={() => setMode("login")} className="btn btn-ghost w-full">
                    <ArrowLeft className="h-4 w-4" /> Back to sign in
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
          <div className="mt-5 flex items-center justify-between text-[11px] text-slate-400">
            <span>© {new Date().getFullYear()} PT. Atras Teknologi Inovatif</span>
            <Link href="/?intro=1" className="inline-flex items-center gap-1 font-medium text-slate-500 transition hover:text-brand-800 active:scale-[0.98]">
              <PlayCircle className="h-3.5 w-3.5" /> Replay Intro
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
