"use client";

import { motion } from "framer-motion";
import { ArrowDown, ArrowUp, CheckCircle2, Circle, CircleDashed, OctagonAlert, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { CommentThread } from "@/components/CommentThread";
import { StatusPill } from "@/components/ui/Badge";
import { Empty } from "@/components/ui/Empty";
import { Field, Select } from "@/components/ui/Field";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { useStore } from "@/lib/store";
import type { Phase, PhaseStatus } from "@/lib/types";
import { cn, fmtDate, idr, uid } from "@/lib/utils";
import { hlClass, mkLog, type TabProps } from "./shared";

const PHASE_STATUSES: PhaseStatus[] = ["Not Started", "In Progress", "Completed", "Blocked"];

const ICON: Record<PhaseStatus, React.ReactNode> = {
  Completed: <CheckCircle2 className="h-5 w-5 text-emerald-600" />,
  "In Progress": <CircleDashed className="h-5 w-5 animate-[spin_6s_linear_infinite] text-brand-700" />,
  "Not Started": <Circle className="h-5 w-5 text-slate-300" />,
  Blocked: <OctagonAlert className="h-5 w-5 text-red-500" />,
};

function PhaseModal({ open, onClose, phase, onSave }: { open: boolean; onClose: () => void; phase?: Phase; onSave: (p: Omit<Phase, "id" | "projectId" | "order">) => void }) {
  const [title, setTitle] = useState(phase?.title ?? "");
  const [status, setStatus] = useState<PhaseStatus>(phase?.status ?? "Not Started");
  const [startDate, setStart] = useState(phase?.startDate ?? "");
  const [endDate, setEnd] = useState(phase?.endDate ?? "");
  const [summary, setSummary] = useState(phase?.summary ?? "");
  const toast = useToast();
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={phase ? "Edit Phase" : "Add Phase"}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={() => {
              if (!title.trim()) return toast("Phase title is required.", "error");
              onSave({ title: title.trim(), status, startDate, endDate, summary });
              onClose();
            }}
          >
            Save
          </button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" className="sm:col-span-2"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label="Status"><Select value={status} onChange={setStatus} options={PHASE_STATUSES} /></Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Start"><input type="date" className="input" value={startDate} onChange={(e) => setStart(e.target.value)} /></Field>
          <Field label="End"><input type="date" className="input" value={endDate} onChange={(e) => setEnd(e.target.value)} /></Field>
        </div>
        <Field label="Summary" className="sm:col-span-2"><textarea className="textarea" rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} /></Field>
      </div>
    </Modal>
  );
}

export function OverviewTab({ project, highlight }: TabProps) {
  const { db, isAdmin, create, update, remove, replaceMany, projectProgress } = useStore();
  const toast = useToast();
  const phases = useMemo(() => db.phases.filter((p) => p.projectId === project.id).sort((a, b) => a.order - b.order), [db.phases, project.id]);
  const [modal, setModal] = useState<{ open: boolean; phase?: Phase; key: number }>({ open: false, key: 0 });
  const [toDelete, setToDelete] = useState<Phase | null>(null);

  const items = db.indentItems.filter((i) => i.projectId === project.id);
  const delivered = items.filter((i) => i.status === "Delivered" || i.status === "Installed").length;
  const permitsPending = db.permits.filter((p) => p.projectId === project.id && (p.status === "Draft" || p.status === "Submitted")).length;
  const poValue = db.commercials.filter((c) => c.projectId === project.id && c.kind === "po").reduce((s, c) => s + c.amount, 0);

  const savePhase = (data: Omit<Phase, "id" | "projectId" | "order">, existing?: Phase) => {
    if (existing) {
      update("phases", existing.id, data, mkLog(project, "overview", {
        category: "Projects",
        entityType: "phase",
        entityId: existing.id,
        actionLabel: "Phase updated",
        description: `Phase ${existing.order} "${data.title}"${existing.status !== data.status ? ` → ${data.status}` : " details updated"}`,
      }));
      toast("Phase updated.");
    } else {
      const ph: Phase = { ...data, id: uid("ph"), projectId: project.id, order: (phases.at(-1)?.order ?? 0) + 1 };
      create("phases", ph, mkLog(project, "overview", {
        category: "Projects",
        entityType: "phase",
        entityId: ph.id,
        actionLabel: "Phase added",
        description: `Phase ${ph.order} "${ph.title}" added`,
      }));
      toast("Phase added.");
    }
  };

  const move = (idx: number, dir: -1 | 1) => {
    const j = idx + dir;
    if (j < 0 || j >= phases.length) return;
    const reordered = [...phases];
    [reordered[idx], reordered[j]] = [reordered[j], reordered[idx]];
    const orderMap = new Map(reordered.map((p, i) => [p.id, i + 1]));
    replaceMany("phases", db.phases.map((p) => (orderMap.has(p.id) ? { ...p, order: orderMap.get(p.id)! } : p)));
  };

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <div className="card p-5">
          <h3 className="mb-2 text-sm font-semibold text-slate-900">Project Summary</h3>
          <p className="text-sm leading-relaxed text-slate-600">{project.summary || <span className="text-slate-400">No summary yet.</span>}</p>
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Phases & Timeline</h3>
              <p className="text-xs text-slate-500">{phases.filter((p) => p.status === "Completed").length} of {phases.length} phases completed · {projectProgress(project.id)}%</p>
            </div>
            {isAdmin && (
              <button className="btn btn-primary btn-sm" onClick={() => setModal({ open: true, key: Date.now() })}>
                <Plus className="h-3.5 w-3.5" /> Add Phase
              </button>
            )}
          </div>
          {phases.length === 0 ? (
            <Empty title="No phases yet" hint={isAdmin ? "Add the first phase to build the timeline." : "The project timeline will appear here."} />
          ) : (
            <ol className="relative">
              {phases.map((ph, i) => (
                <motion.li
                  key={ph.id}
                  layout
                  id={`hl-${ph.id}`}
                  transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  className={cn("relative flex gap-4 rounded-lg pb-5 last:pb-0", hlClass(highlight, ph.id))}
                >
                  {i < phases.length - 1 && (
                    <span className={cn("absolute left-[9.5px] top-6 h-[calc(100%-18px)] w-px", ph.status === "Completed" ? "bg-emerald-300" : "bg-slate-200")} />
                  )}
                  <span className="relative z-10 mt-0.5 bg-white">{ICON[ph.status]}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Phase {ph.order}</span>
                      <StatusPill status={ph.status} />
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-start justify-between gap-2">
                      <h4 className="text-sm font-semibold text-slate-800">{ph.title}</h4>
                      {isAdmin && (
                        <div className="flex items-center gap-0.5">
                          <button className="btn btn-ghost btn-sm h-7 px-1.5" onClick={() => move(i, -1)} disabled={i === 0} title="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
                          <button className="btn btn-ghost btn-sm h-7 px-1.5" onClick={() => move(i, 1)} disabled={i === phases.length - 1} title="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
                          <button className="btn btn-ghost btn-sm h-7 px-1.5" onClick={() => setModal({ open: true, phase: ph, key: Date.now() })} title="Edit"><Pencil className="h-3.5 w-3.5" /></button>
                          <button className="btn btn-ghost btn-sm h-7 px-1.5 text-red-500" onClick={() => setToDelete(ph)} title="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">{fmtDate(ph.startDate)} → {fmtDate(ph.endDate)}</div>
                    {ph.summary && <p className="mt-1 text-sm text-slate-600">{ph.summary}</p>}
                  </div>
                </motion.li>
              ))}
            </ol>
          )}
        </div>

        <div id={`hl-${project.id}`} className={hlClass(highlight, project.id)}>
          <CommentThread
            title="Project Comments"
            entityType="project"
            entityId={project.id}
            clientId={project.clientId}
            projectId={project.id}
            contextLabel={project.name}
            targetUrl={`/projects/${project.id}?tab=overview&highlight=${project.id}`}
          />
        </div>
      </div>

      <aside className="space-y-3">
        <div className="card divide-y divide-slate-100">
          {[
            ["Target start", fmtDate(project.startDate)],
            ["Target end", fmtDate(project.endDate)],
            ["PO reference", project.poRefs.join(", ") || "—"],
            ["Indent delivered", `${delivered} / ${items.length}`],
            ["Permits pending", String(permitsPending)],
            ["PO value", poValue ? idr(poValue) : "—"],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="text-xs text-slate-500">{k}</span>
              <span className="text-right text-sm font-medium text-slate-800">{v}</span>
            </div>
          ))}
        </div>
      </aside>

      <PhaseModal key={modal.key} open={modal.open} phase={modal.phase} onClose={() => setModal((m) => ({ ...m, open: false }))} onSave={(d) => savePhase(d, modal.phase)} />
      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete phase?"
        message={`"${toDelete?.title}" will be removed from the timeline.`}
        onConfirm={() => {
          if (!toDelete) return;
          remove("phases", toDelete.id, mkLog(project, "overview", {
            category: "Projects",
            entityType: "phase",
            entityId: toDelete.id,
            actionLabel: "Phase deleted",
            description: `Phase "${toDelete.title}" deleted`,
          }));
          toast("Phase deleted.");
        }}
      />
    </div>
  );
}
