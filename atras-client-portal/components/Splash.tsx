import { LogoMark } from "./Logo";

export function Splash() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <LogoMark className="h-10 animate-pulse" />
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-800" />
        Loading portal…
      </div>
    </div>
  );
}
