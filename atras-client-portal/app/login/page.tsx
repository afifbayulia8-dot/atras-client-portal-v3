"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/Logo";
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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-100 px-4">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-brand-200/40 blur-3xl" />
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-sm"
      >
        <div key={shakeKey} className={cn("card overflow-hidden", shakeKey > 0 && "animate-shake")}>
          <div className="h-1 bg-gradient-to-r from-brand-900 via-brand-700 to-brand-500" />
          <div className="px-7 pb-7 pt-6">
            <Wordmark />
            <AnimatePresence mode="wait" initial={false}>
              {mode === "login" ? (
                <motion.form
                  key="login"
                  onSubmit={submit}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.2 }}
                  className="mt-6 space-y-4"
                >
                  <div>
                    <h1 className="text-lg font-semibold text-slate-900">Client Portal</h1>
                    <p className="text-xs text-slate-500">Sign in to track your projects with ATI.</p>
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
                  className="mt-6 space-y-4"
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
        <p className="mt-5 text-center text-[11px] text-slate-400">© {new Date().getFullYear()} PT. Atras Teknologi Inovatif · System Integrator since 2020</p>
      </motion.div>
    </div>
  );
}
