"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRightLeft, ClipboardList, Download, FileText, FolderPlus, ListPlus, Paperclip, Plus, Send, Trash2, Upload, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { CommentThread } from "@/components/CommentThread";
import { PageHeader } from "@/components/PageHeader";
import { StatusPill } from "@/components/ui/Badge";
import { Dropzone } from "@/components/ui/Dropzone";
import { Empty } from "@/components/ui/Empty";
import { FileActions } from "@/components/ui/FileActions";
import { Field, Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { ChipTabs, UnderlineTabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { useApproveQuotation } from "@/lib/quotation";
import { useStore } from "@/lib/store";
import type { Commercial, FileRef, Project, RFQ, RFQItem, RFQStatus } from "@/lib/types";
import { cn, downloadFile, fmtBytes, fmtDate, fmtWIB, nowISO, todayISODate, toFileRef, uid } from "@/lib/utils";

const STATUSES: RFQStatus[] = ["Submitted", "Under Review", "Quoted", "Approved", "Declined"];
const CATEGORIES = ["Network / Switching", "Firewall / Security", "Wireless / Access Point", "Server / Storage", "UPS / Power", "Cabling / Passive", "Rack / Enclosure", "CCTV / Access Control", "License / Software", "Service / Installation", "Other"];

const newRow = (): RFQItem => ({ id: uid("ri"), category: CATEGORIES[0], brand: "", model: "", qty: 1, notes: "" });

/* ------------------------------ Client form ------------------------------ */
function RequestForm() {
  const { user, projects, create, db } = useStore();
  const toast = useToast();
  const [target, setTarget] = useState<string>("new");
  const [title, setTitle] = useState("");
  const [urgency, setUrgency] = useState<"Standard" | "Urgent">("Standard");
  const [targetDate, setTargetDate] = useState("");
  const [mode, setMode] = useState<"manual" | "upload">("manual");
  const [rows, setRows] = useState<RFQItem[]>([newRow()]);
  const [files, setFiles] = useState<FileRef[]>([]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validRows = rows.filter((r) => r.brand.trim() || r.model.trim());
  const canSubmit = title.trim() && (validRows.length > 0 || files.length > 0);
  const setRow = (id: string, patch: Partial<RFQItem>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const submit = () => {
    if (!user?.clientId) return;
    if (!title.trim()) return toast("Request title is required.", "error");
    if (!validRows.length && !files.length) return toast("Add at least 1 item or attach 1 file.", "error");
    setSubmitting(true);
    const year = new Date().getFullYear();
    const seq = Math.max(0, ...db.rfqs.map((r) => (r.number.startsWith(`RFQ-${year}-`) ? Number(r.number.split("-")[2]) || 0 : 0))) + 1;
    const rfq: RFQ = {
      id: uid("rfq"),
      number: `RFQ-${year}-${String(seq).padStart(3, "0")}`,
      clientId: user.clientId,
      projectId: target === "new" ? null : target,
      title: title.trim(),
      urgency,
      targetDate,
      items: validRows,
      attachments: files,
      notes,
      status: "Submitted",
      adminNote: "",
      createdBy: user.name,
      createdAt: nowISO(),
      updatedAt: nowISO(),
    };
    setTimeout(() => {
      create("rfqs", rfq, {
        category: "RFQs",
        entityType: "rfq",
        entityId: rfq.id,
        projectId: rfq.projectId,
        clientId: rfq.clientId,
        actionLabel: "Quotation requested",
        description: `${rfq.number} "${rfq.title}" submitted (${urgency}, ${validRows.length} item(s), ${files.length} file(s))`,
        targetUrl: `/request-quotation?highlight=${rfq.id}`,
      });
      toast(`${rfq.number} submitted — ATI will review it shortly.`);
      setTitle("");
      setUrgency("Standard");
      setTargetDate("");
      setRows([newRow()]);
      setFiles([]);
      setNotes("");
      setSubmitting(false);
    }, 450);
  };

  return (
    <div className="card p-5">
      <h2 className="text-sm font-semibold text-slate-900">New Request for Quotation</h2>
      <p className="mb-4 text-xs text-slate-500">List the items you need, or upload a BOQ / spec — at least one is required.</p>
      <div className="grid gap-4 md:grid-cols-4">
        <Field label="Request for" className="md:col-span-2">
          <Select value={target} onChange={setTarget} options={[{ value: "new", label: "New Project" }, ...projects.map((p) => ({ value: p.id, label: `Existing: ${p.name}` }))]} />
        </Field>
        <Field label="Urgency">
          <div className="inline-flex h-9 w-full rounded-lg bg-slate-100 p-0.5 text-xs">
            {(["Standard", "Urgent"] as const).map((u) => (
              <button
                key={u}
                onClick={() => setUrgency(u)}
                className={cn("relative flex-1 rounded-md font-medium transition active:scale-[0.97]", urgency === u ? (u === "Urgent" ? "text-red-700" : "text-brand-900") : "text-slate-500")}
              >
                {urgency === u && <motion.span layoutId="urgency" className="absolute inset-0 rounded-md bg-white shadow-sm" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
                <span className="relative">{u}</span>
              </button>
            ))}
          </div>
        </Field>
        <Field label="Target date"><input type="date" className="input" min={todayISODate()} value={targetDate} onChange={(e) => setTargetDate(e.target.value)} /></Field>
        <Field label="Request title" className="md:col-span-4"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Additional access points for meeting rooms" /></Field>
      </div>

      <UnderlineTabs
        layoutId="rfq-mode"
        value={mode}
        onChange={setMode}
        className="mb-4 mt-5"
        tabs={[
          { id: "manual", label: <span className="flex items-center gap-1.5"><ListPlus className="h-4 w-4" /> Manual Items</span>, count: validRows.length },
          { id: "upload", label: <span className="flex items-center gap-1.5"><Paperclip className="h-4 w-4" /> Upload Documents</span>, count: files.length },
        ]}
      />

      <AnimatePresence mode="wait">
        {mode === "manual" ? (
          <motion.div key="manual" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }}>
            <div className="scrollbar-thin overflow-x-auto">
              <div className="min-w-[760px] space-y-2">
                <div className="grid grid-cols-[1.2fr_1fr_1.3fr_70px_1.3fr_36px] gap-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <span>Category</span><span>Brand</span><span>Type / Model / SKU</span><span>Qty</span><span>Unit / Spec Notes</span><span />
                </div>
                <AnimatePresence initial={false}>
                  {rows.map((r) => (
                    <motion.div
                      key={r.id}
                      layout
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="grid grid-cols-[1.2fr_1fr_1.3fr_70px_1.3fr_36px] gap-2"
                    >
                      <Select value={r.category} onChange={(v) => setRow(r.id, { category: v })} options={CATEGORIES} />
                      <input className="input" placeholder="Cisco" value={r.brand} onChange={(e) => setRow(r.id, { brand: e.target.value })} />
                      <input className="input" placeholder="C9200L-24P-4G-E" value={r.model} onChange={(e) => setRow(r.id, { model: e.target.value })} />
                      <input type="number" min={1} className="input tabular-nums" value={r.qty} onChange={(e) => setRow(r.id, { qty: Math.max(1, Number(e.target.value)) })} />
                      <input className="input" placeholder="unit, spec, location…" value={r.notes} onChange={(e) => setRow(r.id, { notes: e.target.value })} />
                      <button className="btn btn-ghost h-9 px-2 text-slate-400 hover:text-red-500" onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((x) => x.id !== r.id) : [newRow()]))} title="Remove row">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
            <button className="btn btn-secondary btn-sm mt-3" onClick={() => setRows((rs) => [...rs, newRow()])}><Plus className="h-3.5 w-3.5" /> Add Item</button>
          </motion.div>
        ) : (
          <motion.div key="upload" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }}>
            <Dropzone
              accept=".pdf,.xlsx,.xls,.csv,.docx,.png,.jpg"
              label="Drag & drop BOQ, specs or photos"
              onFiles={async (fs) => {
                const refs = await Promise.all(fs.map((f) => toFileRef(f)));
                setFiles((x) => [...x, ...(refs as FileRef[])]);
              }}
            />
            <div className="mt-3 space-y-1.5">
              <AnimatePresence initial={false}>
                {files.map((f, i) => (
                  <motion.div key={f.name + i} layout initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -10 }} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm">
                    <span className="flex min-w-0 items-center gap-2"><FileText className="h-4 w-4 shrink-0 text-brand-700" /><span className="truncate">{f.name}</span><span className="text-xs text-slate-400">{fmtBytes(f.size)}</span></span>
                    <button className="btn btn-ghost btn-sm" onClick={() => setFiles((x) => x.filter((_, j) => j !== i))}><X className="h-3.5 w-3.5" /></button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Field label="Notes (optional)" className="mt-5"><textarea className="textarea" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Site constraints, preferred brands, budget range…" /></Field>
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-xs text-slate-500">{validRows.length} item(s) · {files.length} file(s)</span>
        <button className="btn btn-primary" disabled={!canSubmit || submitting} onClick={submit}>
          {submitting ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Send className="h-4 w-4" />} Submit Request
        </button>
      </div>
    </div>
  );
}

/* ------------------------------ RFQ detail ------------------------------ */
function RFQDetail({ rfq, onClose }: { rfq: RFQ | null; onClose: () => void }) {
  const { db, isAdmin, update, create, clientName, getProject } = useStore();
  const toast = useToast();
  const approve = useApproveQuotation();
  const router = useRouter();
  const cur = rfq ? db.rfqs.find((r) => r.id === rfq.id) ?? rfq : null;
  const [note, setNote] = useState("");
  useEffect(() => setNote(cur?.adminNote ?? ""), [cur?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!cur) return <Modal open={false} onClose={onClose}>{null}</Modal>;
  const proj = cur.projectId ? getProject(cur.projectId) : undefined;
  const log = (actionLabel: string, description: string, projectId = cur.projectId) => ({
    category: "RFQs" as const,
    entityType: "rfq" as const,
    entityId: cur.id,
    projectId,
    clientId: cur.clientId,
    actionLabel,
    description,
    targetUrl: `/request-quotation?highlight=${cur.id}`,
  });

  const setStatus = (status: RFQStatus) => {
    if (status === cur.status) return;
    if (status === "Approved") {
      const quote =
        db.commercials.find((c) => c.id === cur.quotationId) ??
        db.commercials.find((c) => c.kind === "quotation" && c.projectId === cur.projectId && c.scope === cur.title);
      if (!quote) {
        toast(`Convert ${cur.number} to a quotation (and set its amount) before approving.`, "error");
        return;
      }
      const r = approve(quote);
      if (!r.ok) {
        toast(r.message, "error");
        return;
      }
      update("rfqs", cur.id, { status, quotationId: quote.id, updatedAt: nowISO() }, log("RFQ approved", `${cur.number} approved — ${quote.number}`));
      toast(r.message);
      return;
    }
    update("rfqs", cur.id, { status, updatedAt: nowISO() }, log(`RFQ ${status.toLowerCase()}`, `${cur.number} "${cur.title}" moved to ${status}`));
    toast(`${cur.number} → ${status}`);
  };

  const convertToProject = (): Project => {
    const id = uid("prj");
    const p: Project = {
      id,
      clientId: cur.clientId,
      name: cur.title,
      location: db.clients.find((c) => c.id === cur.clientId)?.address ?? "",
      poRefs: [],
      status: "Planning",
      startDate: cur.targetDate,
      endDate: "",
      summary: `Created from ${cur.number}. ${cur.notes}`.trim(),
      createdAt: nowISO(),
      updatedAt: nowISO(),
    };
    create("projects", p, { category: "Projects", entityType: "project", entityId: id, projectId: id, clientId: cur.clientId, actionLabel: "Project created", description: `${p.name} created from ${cur.number}`, targetUrl: `/projects/${id}?tab=overview` });
    update("rfqs", cur.id, { projectId: id, updatedAt: nowISO() });
    return p;
  };

  const convertToQuotation = () => {
    const p = proj ?? convertToProject();
    const c: Commercial = {
      id: uid("cm"),
      projectId: p.id,
      kind: "quotation",
      number: `Q-${String(Math.max(0, ...db.commercials.map((x) => Number(/^Q-(\d+)/.exec(x.number)?.[1] ?? 0))) + 1).padStart(4, "0")}`,
      scope: cur.title,
      issueDate: todayISODate(),
      validity: "7-day lock",
      paymentTerm: "Unpaid",
      amount: 0,
      file: cur.quoteFile,
      updatedAt: nowISO(),
    };
    create("commercials", c, { category: "Commercials", entityType: "commercial", entityId: c.id, projectId: p.id, clientId: cur.clientId, actionLabel: "Quotation drafted", description: `${c.number} drafted from ${cur.number}`, targetUrl: `/projects/${p.id}?tab=commercials&highlight=${c.id}` });
    update("rfqs", cur.id, { status: "Quoted", projectId: p.id, quotationId: c.id, updatedAt: nowISO() }, log("RFQ quoted", `${cur.number} converted to quotation ${c.number}`, p.id));
    toast(`Quotation ${c.number} created — set the amount in Commercials.`);
    onClose();
    router.push(`/projects/${p.id}?tab=commercials&highlight=${c.id}`);
  };

  return (
    <Modal
      open={!!rfq}
      onClose={onClose}
      size="xl"
      title={<span className="flex flex-wrap items-center gap-2">{cur.number} <StatusPill status={cur.status} /> <StatusPill status={cur.urgency} /></span>}
      subtitle={`${cur.title} · ${clientName(cur.clientId)} · by ${cur.createdBy} · ${fmtWIB(cur.createdAt)}`}
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px] [&>*]:min-w-0">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-600">
            <span>Project: {proj ? <Link href={`/projects/${proj.id}`} className="font-medium text-brand-700 hover:underline" onClick={onClose}>{proj.name}</Link> : <b>New Project</b>}</span>
            <span>Target date: <b>{fmtDate(cur.targetDate)}</b></span>
            <span>Updated: {fmtWIB(cur.updatedAt)}</span>
          </div>
          <div>
            <div className="label">Requested items</div>
            {cur.items.length === 0 ? (
              <p className="text-xs text-slate-400">No manual items — see attachments.</p>
            ) : (
              <div className="scrollbar-thin overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full min-w-[520px]">
                  <thead className="bg-slate-50"><tr><th className="th">Category</th><th className="th">Brand</th><th className="th">Type / Model / SKU</th><th className="th text-right">Qty</th><th className="th">Notes</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {cur.items.map((i) => (
                      <tr key={i.id}><td className="td text-xs">{i.category}</td><td className="td">{i.brand}</td><td className="td font-mono text-xs">{i.model}</td><td className="td text-right tabular-nums">{i.qty}</td><td className="td text-xs text-slate-500">{i.notes || "—"}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          {cur.attachments.length > 0 && (
            <div>
              <div className="label">Attachments</div>
              <div className="space-y-1.5">
                {cur.attachments.map((f, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm">
                    <span className="flex min-w-0 items-center gap-2"><FileText className="h-4 w-4 shrink-0 text-brand-700" /><span className="truncate">{f.name}</span><span className="text-xs text-slate-400">{fmtBytes(f.size)}</span></span>
                    <button className="btn btn-ghost btn-sm" onClick={() => !downloadFile(f) && toast("Stored as metadata only in demo mode.", "info")}><Download className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {cur.notes && (
            <div>
              <div className="label">Client notes</div>
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">{cur.notes}</p>
            </div>
          )}
          <CommentThread compact entityType="rfq" entityId={cur.id} clientId={cur.clientId} projectId={cur.projectId} contextLabel={cur.number} targetUrl={`/request-quotation?highlight=${cur.id}`} />
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-slate-200 p-4">
            <div className="label">Quotation from ATI</div>
            {cur.quoteFile ? <FileActions file={cur.quoteFile} title={`Quotation for ${cur.number}`} /> : <p className="text-xs text-slate-400">Not quoted yet.</p>}
            {cur.adminNote && !isAdmin && <p className="mt-3 rounded-lg bg-brand-50/60 px-3 py-2 text-xs text-slate-600">{cur.adminNote}</p>}
          </div>

          {isAdmin && (
            <div className="space-y-3 rounded-xl border border-brand-100 bg-brand-50/30 p-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-brand-800">Admin actions</div>
              <Field label="Status"><Select value={cur.status} onChange={setStatus} options={STATUSES} /></Field>
              <Field label="Note to client">
                <textarea className="textarea" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
              </Field>
              <button
                className="btn btn-secondary btn-sm w-full"
                disabled={note === cur.adminNote}
                onClick={() => {
                  update("rfqs", cur.id, { adminNote: note, updatedAt: nowISO() }, log("RFQ note updated", `${cur.number}: "${note.slice(0, 60)}"`));
                  toast("Note saved.");
                }}
              >
                Save note
              </button>
              <div>
                <span className="label">Attach generated quote PDF</span>
                <Dropzone
                  compact
                  accept=".pdf"
                  multiple={false}
                  label={cur.quoteFile ? "Replace quote PDF" : "Drop quote PDF"}
                  onFiles={async ([f]) => {
                    const ref = (await toFileRef(f)) as FileRef;
                    update("rfqs", cur.id, { quoteFile: ref, status: cur.status === "Submitted" || cur.status === "Under Review" ? "Quoted" : cur.status, updatedAt: nowISO() }, log("Quote attached", `${cur.number}: quote PDF ${ref.name} attached`));
                    toast("Quote PDF attached.");
                  }}
                />
              </div>
              <div className="grid gap-2 border-t border-brand-100 pt-3">
                {!proj && (
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      const p = convertToProject();
                      toast(`Project "${p.name}" created.`);
                      onClose();
                      router.push(`/projects/${p.id}`);
                    }}
                  >
                    <FolderPlus className="h-3.5 w-3.5" /> Convert to Project
                  </button>
                )}
                <button className="btn btn-primary btn-sm" onClick={convertToQuotation}>
                  <ArrowRightLeft className="h-3.5 w-3.5" /> Convert to Quotation
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </Modal>
  );
}

/* ------------------------------ Page ------------------------------ */
function RFQPage() {
  const { db, isAdmin, user, activeClientId, clientName, getProject } = useStore();
  const search = useSearchParams();
  const highlight = search.get("highlight");
  const [filter, setFilter] = useState<"All" | RFQStatus>("All");
  const [open, setOpen] = useState<RFQ | null>(null);
  const opened = useRef<string | null>(null);

  const rfqs = useMemo(
    () =>
      db.rfqs
        .filter((r) => (isAdmin ? activeClientId === "all" || r.clientId === activeClientId : r.clientId === user?.clientId))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [db.rfqs, isAdmin, activeClientId, user]
  );
  const list = rfqs.filter((r) => filter === "All" || r.status === filter);

  useEffect(() => {
    if (highlight && opened.current !== highlight) {
      const r = rfqs.find((x) => x.id === highlight);
      if (r) {
        opened.current = highlight;
        setOpen(r);
      }
    }
  }, [highlight, rfqs]);

  return (
    <div>
      <PageHeader
        eyebrow={isAdmin ? (activeClientId === "all" ? "All Clients" : clientName(activeClientId)) : clientName(user?.clientId ?? "")}
        title={isAdmin ? "Incoming Quotation Requests" : "Request Quotation"}
        subtitle={isAdmin ? "Review RFQs, attach quotes and convert them to projects or quotations." : "Ask ATI for pricing on hardware, licenses or services."}
      />

      {!isAdmin && <RequestForm />}

      <section className={cn(!isAdmin && "mt-8")}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900">{isAdmin ? "All Incoming RFQs" : "My Quotation Requests"}</h2>
          <ChipTabs
            layoutId="rfq-filter"
            value={filter}
            onChange={setFilter}
            tabs={(["All", ...STATUSES] as const).map((s) => ({ id: s, label: s, count: s === "All" ? rfqs.length : rfqs.filter((r) => r.status === s).length || undefined }))}
          />
        </div>
        {list.length === 0 ? (
          <Empty icon={ClipboardList} title="No quotation requests" hint={isAdmin ? "Client RFQs will land here." : "Submit your first request above."} />
        ) : (
          <div className="card scrollbar-thin overflow-x-auto">
            <table className="w-full min-w-[880px]">
              <thead className="border-b border-slate-100 bg-slate-50/60">
                <tr>
                  <th className="th">RFQ No.</th>
                  <th className="th">Title</th>
                  {isAdmin && <th className="th">Client</th>}
                  <th className="th">Project</th>
                  <th className="th">Urgency</th>
                  <th className="th">Items / Files</th>
                  <th className="th">Submitted</th>
                  <th className="th">Status</th>
                  <th className="th">Quote</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((r) => (
                  <tr key={r.id} onClick={() => setOpen(r)} className={cn("row-press", highlight === r.id && "highlight-flash")}>
                    <td className="td whitespace-nowrap font-mono text-xs font-semibold">{r.number}</td>
                    <td className="td max-w-[240px]"><span className="line-clamp-1 font-medium text-slate-800">{r.title}</span></td>
                    {isAdmin && <td className="td text-xs">{clientName(r.clientId)}</td>}
                    <td className="td max-w-[200px] text-xs"><span className="line-clamp-1">{r.projectId ? getProject(r.projectId)?.name ?? "—" : "New Project"}</span></td>
                    <td className="td"><StatusPill status={r.urgency} /></td>
                    <td className="td text-xs tabular-nums">{r.items.length} / {r.attachments.length}</td>
                    <td className="td whitespace-nowrap text-xs text-slate-500">{fmtWIB(r.createdAt)}</td>
                    <td className="td"><StatusPill status={r.status} /></td>
                    <td className="td">{r.quoteFile ? <FileActions file={r.quoteFile} size="xs" title={`Quotation for ${r.number}`} /> : <span className="text-xs text-slate-400">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <RFQDetail rfq={open} onClose={() => setOpen(null)} />
      {isAdmin && rfqs.length === 0 && (
        <p className="mt-4 flex items-center gap-1 text-xs text-slate-400"><Upload className="h-3 w-3" /> Tip: log in as the client to submit a test RFQ.</p>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <RFQPage />
    </Suspense>
  );
}
