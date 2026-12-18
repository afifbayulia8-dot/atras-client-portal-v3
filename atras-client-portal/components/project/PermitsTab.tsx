"use client";

import { CalendarRange, FileText, MessageSquare, Pencil, Plus, ShieldCheck, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { CommentThread } from "@/components/CommentThread";
import { Badge, StatusPill } from "@/components/ui/Badge";
import { Dropzone } from "@/components/ui/Dropzone";
import { Empty } from "@/components/ui/Empty";
import { FileActions } from "@/components/ui/FileActions";
import { Field, Select } from "@/components/ui/Field";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { ChipTabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { useStore } from "@/lib/store";
import type { FileRef, Permit, PermitStatus } from "@/lib/types";
import { cn, fmtBytes, fmtDate, fmtWIB, nowISO, todayISODate, toFileRef, uid } from "@/lib/utils";
import { hlClass, mkLog, type TabProps } from "./shared";

const STATUSES: PermitStatus[] = ["Draft", "Submitted", "Approved", "Expired", "Rejected"];
const TYPES = ["Work Permit", "Ceiling Access", "Loading Dock", "Height Work", "JSA / Safety", "PPE", "Personnel Clearance", "Other"];

type Draft = Omit<Permit, "id" | "projectId" | "updatedAt">;

function PermitForm({ open, onClose, permit, onSave }: { open: boolean; onClose: () => void; permit?: Permit; onSave: (d: Draft, fileChanged: boolean) => void }) {
  const [d, setD] = useState<Draft>(
    permit ? { ...permit } : { title: "", type: "Work Permit", refNo: "", validFrom: "", validUntil: "", status: "Draft", notes: "", file: undefined }
  );
  const [fileChanged, setFileChanged] = useState(false);
  const toast = useToast();
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={permit ? "Edit Permit" : "Add Permit"}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={() => {
              if (!d.title.trim()) return toast("Permit title is required.", "error");
              onSave(d, fileChanged);
              onClose();
            }}
          >
            Save
          </button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Permit title" className="sm:col-span-2"><input className="input" value={d.title} onChange={(e) => set("title", e.target.value)} /></Field>
        <Field label="Permit type"><Select value={d.type} onChange={(v) => set("type", v)} options={TYPES} /></Field>
        <Field label="Reference No."><input className="input font-mono" value={d.refNo} onChange={(e) => set("refNo", e.target.value)} /></Field>
        <Field label="Valid from"><input type="date" className="input" value={d.validFrom} onChange={(e) => set("validFrom", e.target.value)} /></Field>
        <Field label="Valid until"><input type="date" className="input" value={d.validUntil} onChange={(e) => set("validUntil", e.target.value)} /></Field>
        <Field label="Status"><Select value={d.status} onChange={(v) => set("status", v)} options={STATUSES} /></Field>
        <Field label="Notes" className="sm:col-span-2"><textarea className="textarea" rows={2} value={d.notes} onChange={(e) => set("notes", e.target.value)} /></Field>
        <div className="sm:col-span-2">
          <span className="label">Signed permit PDF</span>
          {d.file ? (
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <span className="flex min-w-0 items-center gap-2 text-sm text-slate-700">
                <FileText className="h-4 w-4 shrink-0 text-brand-700" />
                <span className="truncate">{d.file.name}</span>
                <span className="text-xs text-slate-400">{fmtBytes(d.file.size)}</span>
              </span>
              <button className="btn btn-ghost btn-sm" onClick={() => { set("file", undefined); setFileChanged(true); }}><X className="h-3.5 w-3.5" /> Remove</button>
            </div>
          ) : (
            <Dropzone
              compact
              accept=".pdf"
              multiple={false}
              label="Drop the signed permit PDF or click to browse"
              onFiles={async ([f]) => {
                set("file", (await toFileRef(f)) as FileRef);
                setFileChanged(true);
              }}
            />
          )}
        </div>
      </div>
    </Modal>
  );
}

export function PermitsTab({ project, highlight }: TabProps) {
  const { db, isAdmin, create, update, remove } = useStore();
  const toast = useToast();
  const all = useMemo(() => db.permits.filter((p) => p.projectId === project.id), [db.permits, project.id]);
  const [filter, setFilter] = useState<"All" | PermitStatus>("All");
  const [form, setForm] = useState<{ open: boolean; permit?: Permit; key: number }>({ open: false, key: 0 });
  const [commentsFor, setCommentsFor] = useState<Permit | null>(null);
  const [toDelete, setToDelete] = useState<Permit | null>(null);
  const today = todayISODate();
  const list = all.filter((p) => filter === "All" || p.status === filter);

  const save = (d: Draft, fileChanged: boolean, existing?: Permit) => {
    if (existing) {
      const changes: string[] = [];
      if (existing.status !== d.status) changes.push(`status ${existing.status} → ${d.status}`);
      if (existing.validFrom !== d.validFrom || existing.validUntil !== d.validUntil) changes.push(`validity ${fmtDate(d.validFrom)} – ${fmtDate(d.validUntil)}`);
      if (fileChanged) changes.push(d.file ? `signed PDF ${existing.file ? "replaced" : "uploaded"}` : "PDF removed");
      update("permits", existing.id, { ...d, updatedAt: nowISO() }, mkLog(project, "permits", {
        category: "Permits",
        entityType: "permit",
        entityId: existing.id,
        actionLabel: existing.status !== d.status ? `Permit ${d.status.toLowerCase()}` : "Permit updated",
        description: `${d.title} (${d.refNo || "no ref"}) — ${changes.join(", ") || "details updated"}`,
      }));
      toast("Permit updated.");
    } else {
      const p: Permit = { ...d, id: uid("pm"), projectId: project.id, updatedAt: nowISO() };
      create("permits", p, mkLog(project, "permits", {
        category: "Permits",
        entityType: "permit",
        entityId: p.id,
        actionLabel: "Permit added",
        description: `${p.title} (${p.type}) added as ${p.status}${p.file ? " with signed PDF" : ""}`,
      }));
      toast("Permit added.");
    }
  };

  const quickStatus = (p: Permit, status: PermitStatus) => {
    if (status === p.status) return;
    update("permits", p.id, { status, updatedAt: nowISO() }, mkLog(project, "permits", {
      category: "Permits",
      entityType: "permit",
      entityId: p.id,
      actionLabel: `Permit ${status.toLowerCase()}`,
      description: `${p.title} (${p.refNo || "no ref"}) status changed to ${status}`,
    }));
    toast(`${p.title} → ${status}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ChipTabs
          layoutId="permit-filter"
          value={filter}
          onChange={setFilter}
          tabs={(["All", ...STATUSES] as const).map((s) => ({ id: s, label: s, count: s === "All" ? all.length : all.filter((p) => p.status === s).length || undefined }))}
        />
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setForm({ open: true, key: Date.now() })}>
            <Plus className="h-4 w-4" /> Add Permit
          </button>
        )}
      </div>

      {list.length === 0 ? (
        <Empty icon={ShieldCheck} title="No permits" hint="Work permits, ceiling access, loading dock, JSA/PPE and personnel clearances are tracked here." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => {
            const lapsed = p.status === "Approved" && p.validUntil && p.validUntil < today;
            const cc = db.comments.filter((c) => c.entityType === "permit" && c.entityId === p.id).length;
            return (
              <div key={p.id} id={`hl-${p.id}`} className={cn("card flex flex-col p-4", hlClass(highlight, p.id))}>
                <div className="flex items-start justify-between gap-2">
                  <Badge tone="blue">{p.type}</Badge>
                  {isAdmin ? (
                    <select value={p.status} onChange={(e) => quickStatus(p, e.target.value as PermitStatus)} className="input h-7 w-[118px] px-2 text-xs">
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  ) : (
                    <StatusPill status={p.status} />
                  )}
                </div>
                <h4 className="mt-2 text-sm font-semibold text-slate-900">{p.title}</h4>
                <div className="font-mono text-[11px] text-slate-500">{p.refNo || "—"}</div>
                <div className={cn("mt-2 flex items-center gap-1.5 text-xs", lapsed ? "text-red-600" : "text-slate-600")}>
                  <CalendarRange className="h-3.5 w-3.5" /> {fmtDate(p.validFrom)} – {fmtDate(p.validUntil)}
                  {lapsed && <Badge tone="red">Validity passed</Badge>}
                </div>
                {p.notes && <p className="mt-2 line-clamp-2 text-xs text-slate-500">{p.notes}</p>}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 mt-3">
                  <FileActions file={p.file} title={`${p.title} — ${p.refNo}`} size="xs" />
                  <div className="flex items-center gap-0.5">
                    <button className="btn btn-ghost btn-sm h-7 px-2" onClick={() => setCommentsFor(p)}>
                      <MessageSquare className="h-3.5 w-3.5" /> <span className="text-[11px] tabular-nums">{cc}</span>
                    </button>
                    {isAdmin && (
                      <>
                        <button className="btn btn-ghost btn-sm h-7 px-1.5" onClick={() => setForm({ open: true, permit: p, key: Date.now() })} title="Edit"><Pencil className="h-3.5 w-3.5" /></button>
                        <button className="btn btn-ghost btn-sm h-7 px-1.5 text-red-500" onClick={() => setToDelete(p)} title="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
                      </>
                    )}
                  </div>
                </div>
                <div className="mt-2 text-[10px] text-slate-400">Updated {fmtWIB(p.updatedAt)}</div>
              </div>
            );
          })}
        </div>
      )}

      <PermitForm key={form.key} open={form.open} permit={form.permit} onClose={() => setForm((f) => ({ ...f, open: false }))} onSave={(d, fc) => save(d, fc, form.permit)} />

      <Modal open={!!commentsFor} onClose={() => setCommentsFor(null)} title={commentsFor?.title} subtitle={commentsFor?.refNo}>
        {commentsFor && (
          <CommentThread
            compact
            entityType="permit"
            entityId={commentsFor.id}
            clientId={project.clientId}
            projectId={project.id}
            contextLabel={commentsFor.title}
            targetUrl={`/projects/${project.id}?tab=permits&highlight=${commentsFor.id}`}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete permit?"
        message={`${toDelete?.title} will be removed.`}
        onConfirm={() => {
          if (!toDelete) return;
          remove("permits", toDelete.id, mkLog(project, "permits", {
            category: "Permits",
            entityType: "permit",
            entityId: toDelete.id,
            actionLabel: "Permit deleted",
            description: `${toDelete.title} removed`,
          }));
          toast("Permit deleted.");
        }}
      />
    </div>
  );
}
