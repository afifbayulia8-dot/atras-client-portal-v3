"use client";

import { AnimatePresence, motion } from "framer-motion";
import { FileText, MessageSquare, Pencil, Plus, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { CommentThread } from "@/components/CommentThread";
import { Badge } from "@/components/ui/Badge";
import { Drawer } from "@/components/ui/Drawer";
import { Dropzone } from "@/components/ui/Dropzone";
import { Empty } from "@/components/ui/Empty";
import { FileActions } from "@/components/ui/FileActions";
import { Field, Select } from "@/components/ui/Field";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { UnderlineTabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { useStore } from "@/lib/store";
import type { DocCategory, DocumentItem, FileRef } from "@/lib/types";
import { cn, fmtBytes, fmtWIB, nowISO, toFileRef, uid } from "@/lib/utils";
import { hlClass, mkLog, type TabProps } from "./shared";

const CATS: DocCategory[] = ["Assessments", "Certifications", "Drawings", "Handover"];
type Draft = Pick<DocumentItem, "title" | "category" | "version" | "notes" | "file">;

function DocForm({ open, onClose, doc, onSave }: { open: boolean; onClose: () => void; doc?: DocumentItem; onSave: (d: Draft, replaced: boolean) => void }) {
  const [d, setD] = useState<Draft>(doc ? { title: doc.title, category: doc.category, version: doc.version, notes: doc.notes, file: doc.file } : { title: "", category: "Assessments", version: "v1", notes: "", file: undefined });
  const [replaced, setReplaced] = useState(false);
  const toast = useToast();
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={doc ? "Edit / Replace Document" : "Upload Document"}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={() => {
              if (!d.file) return toast("Attach a PDF file.", "error");
              if (!d.title.trim()) return toast("Title is required.", "error");
              onSave(d, replaced);
              onClose();
            }}
          >
            {doc ? "Save" : "Upload"}
          </button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-3">
          <span className="label">File (PDF)</span>
          {d.file ? (
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <span className="flex min-w-0 items-center gap-2 text-sm text-slate-700">
                <FileText className="h-4 w-4 shrink-0 text-brand-700" />
                <span className="truncate">{d.file.name}</span>
                <span className="text-xs text-slate-400">{fmtBytes(d.file.size)}</span>
              </span>
              <button className="btn btn-ghost btn-sm" onClick={() => set("file", undefined)}><X className="h-3.5 w-3.5" /> {doc ? "Replace" : "Remove"}</button>
            </div>
          ) : (
            <Dropzone
              compact
              accept=".pdf"
              multiple={false}
              onFiles={async ([f]) => {
                set("file", (await toFileRef(f)) as FileRef);
                setReplaced(true);
                if (!d.title) set("title", f.name.replace(/\.pdf$/i, "").replace(/[-_]+/g, " "));
              }}
            />
          )}
        </div>
        <Field label="Title" className="sm:col-span-3"><input className="input" value={d.title} onChange={(e) => set("title", e.target.value)} /></Field>
        <Field label="Category"><Select value={d.category} onChange={(v) => set("category", v)} options={CATS} /></Field>
        <Field label="Version"><input className="input" value={d.version} onChange={(e) => set("version", e.target.value)} placeholder="v1, R1…" /></Field>
        <div />
        <Field label="Notes" className="sm:col-span-3"><textarea className="textarea" rows={2} value={d.notes} onChange={(e) => set("notes", e.target.value)} /></Field>
      </div>
    </Modal>
  );
}

export function DocumentsTab({ project, highlight }: TabProps) {
  const { db, user, isAdmin, create, update, remove } = useStore();
  const toast = useToast();
  const all = useMemo(() => db.documents.filter((d) => d.projectId === project.id).sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)), [db.documents, project.id]);
  const [filter, setFilter] = useState<"All" | DocCategory>("All");
  const [form, setForm] = useState<{ open: boolean; doc?: DocumentItem; key: number }>({ open: false, key: 0 });
  const [commentsFor, setCommentsFor] = useState<DocumentItem | null>(null);
  const [toDelete, setToDelete] = useState<DocumentItem | null>(null);
  const list = all.filter((d) => filter === "All" || d.category === filter);

  const save = (d: Draft, replaced: boolean, existing?: DocumentItem) => {
    if (existing) {
      update("documents", existing.id, { ...d, ...(replaced ? { uploadedAt: nowISO(), uploaderName: user?.name ?? "" } : {}) }, mkLog(project, "documents", {
        category: "Documents",
        entityType: "document",
        entityId: existing.id,
        actionLabel: replaced ? "Document replaced" : "Document updated",
        description: `${d.title} ${d.version}${replaced ? ` — new file ${d.file?.name}` : " details updated"}`,
      }));
      toast("Document saved.");
    } else {
      const doc: DocumentItem = { ...d, id: uid("dc"), projectId: project.id, uploadedAt: nowISO(), uploaderName: user?.name ?? "" };
      create("documents", doc, mkLog(project, "documents", {
        category: "Documents",
        entityType: "document",
        entityId: doc.id,
        actionLabel: "Document uploaded",
        description: `${doc.title} ${doc.version} uploaded (${doc.category})`,
      }));
      toast("Document uploaded.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <UnderlineTabs
          layoutId="doc-filter"
          value={filter}
          onChange={setFilter}
          tabs={(["All", ...CATS] as const).map((c) => ({ id: c, label: c, count: c === "All" ? all.length : all.filter((d) => d.category === c).length }))}
          className="flex-1 border-b-0"
        />
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setForm({ open: true, key: Date.now() })}>
            <Plus className="h-4 w-4" /> Upload Document
          </button>
        )}
      </div>

      {list.length === 0 ? (
        <Empty icon={FileText} title="No documents" hint="Benchmarks, certifications, surveys, as-built drawings and BAST documents appear here." />
      ) : (
        <div className="card divide-y divide-slate-100">
          <AnimatePresence initial={false}>
            {list.map((d) => {
              const cc = db.comments.filter((c) => c.entityType === "document" && c.entityId === d.id).length;
              return (
                <motion.div
                  key={d.id}
                  id={`hl-${d.id}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={cn("flex flex-col gap-3 px-4 py-3 transition hover:bg-slate-50/60 sm:flex-row sm:items-center", hlClass(highlight, d.id))}
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
                  <span className="shrink-0 rounded-lg bg-red-50 p-2 text-red-600"><FileText className="h-5 w-5" /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-800">{d.title}</span>
                      <Badge tone="navy">{d.version}</Badge>
                      <Badge tone="slate">{d.category}</Badge>
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 sm:truncate">
                      <span className="font-mono">{d.file?.name}</span> · {d.file ? fmtBytes(d.file.size) : "—"} · Uploaded {fmtWIB(d.uploadedAt)} by {d.uploaderName}
                    </div>
                    {d.notes && <div className="mt-0.5 text-xs text-slate-400">{d.notes}</div>}
                  </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1 sm:shrink-0">
                    <FileActions file={d.file} title={`${d.title} ${d.version}`} />
                    <button className="btn btn-ghost btn-sm" onClick={() => setCommentsFor(d)}>
                      <MessageSquare className="h-3.5 w-3.5" /> {cc}
                    </button>
                    {isAdmin && (
                      <>
                        <button className="btn btn-ghost btn-sm px-1.5" onClick={() => setForm({ open: true, doc: d, key: Date.now() })} title="Edit / Replace"><Pencil className="h-3.5 w-3.5" /></button>
                        <button className="btn btn-ghost btn-sm px-1.5 text-red-500" onClick={() => setToDelete(d)} title="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
                      </>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <DocForm key={form.key} open={form.open} doc={form.doc} onClose={() => setForm((f) => ({ ...f, open: false }))} onSave={(d, r) => save(d, r, form.doc)} />

      <Drawer open={!!commentsFor} onClose={() => setCommentsFor(null)} title={commentsFor?.title} subtitle={commentsFor ? `${commentsFor.version} · ${commentsFor.file?.name}` : undefined}>
        {commentsFor && (
          <CommentThread
            compact
            entityType="document"
            entityId={commentsFor.id}
            clientId={project.clientId}
            projectId={project.id}
            contextLabel={`${commentsFor.title} ${commentsFor.version}`}
            targetUrl={`/projects/${project.id}?tab=documents&highlight=${commentsFor.id}`}
          />
        )}
      </Drawer>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete document?"
        message={`${toDelete?.title} ${toDelete?.version} will be removed.`}
        onConfirm={() => {
          if (!toDelete) return;
          remove("documents", toDelete.id, mkLog(project, "documents", {
            category: "Documents",
            entityType: "document",
            entityId: toDelete.id,
            actionLabel: "Document deleted",
            description: `${toDelete.title} ${toDelete.version} deleted`,
          }));
          toast("Document deleted.");
        }}
      />
    </div>
  );
}
