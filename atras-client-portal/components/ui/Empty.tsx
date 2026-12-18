import { Inbox } from "lucide-react";

export function Empty({ title, hint, icon: Icon = Inbox, action }: { title: string; hint?: string; icon?: React.ComponentType<{ className?: string }>; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-200 bg-white/60 backdrop-blur px-6 py-12 text-center">
      <div className="mb-3 rounded-full tint p-3">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm font-medium text-slate-800">{title}</p>
      {hint && <p className="mt-1 max-w-sm text-xs text-slate-500">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
