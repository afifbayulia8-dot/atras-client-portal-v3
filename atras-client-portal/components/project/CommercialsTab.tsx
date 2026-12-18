"use client";

import { FileText, MessageSquare, Pencil, Plus, Receipt, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { CommentThread } from "@/components/CommentThread";
import { StatusPill } from "@/components/ui/Badge";
import { Drawer } from "@/components/ui/Drawer";
import { Dropzone } from "@/components/ui/Dropzone";
import { Empty } from "@/components/ui/Empty";
import { FileActions } from "@/components/ui/FileActions";
import { Field, Select } from "@/components/ui/Field";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { UnderlineTabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { useApproveQuotation } from "@/lib/quotation";
import { useStore } from "@/lib/store";
import type { Commercial, CommercialKind, FileRef, PaymentTerm, Validity } from "@/lib/types";
import { cn, fmtBytes, fmtDate, idr, nowISO, todayISODate, toFileRef, uid } from "@/lib/utils";
import { hlClass, mkLog, type TabProps } from "./shared";

const KINDS: { id: CommercialKind; label: string; short: string }[] = [
  { id: "quotation", label: "Quotations", short: "Quote" },
  { id: "po", label: "Purchase Orders (PO)", short: "PO" },
  { id: "invoice", label: "Invoices & Payments", short: "Invoice" },
];
const VALIDITY: Validity[] = ["Active", "7-day lock", "Approved", "Expired", "Closed"];
const validityFor = (k: CommercialKind) => (k === "quotation" ? VALIDITY : VALIDITY.filter((v) => v !== "Approved"));
const TERMS: PaymentTerm[] = ["100% Paid", "50% DP Paid", "Unpaid", "Overdue", "N/A"];

type Draft = Omit<Commercial, "id" | "projectId" | "updatedAt">;

function CommercialForm({ open, onClose, item, kind, onSave }: { open: boolean; onClose: () => void; item?: Commercial; kind: CommercialKind; onSave: (d: Draft) => void }) {
  const [d, setD] = useState<Draft>(
    item ? { ...item } : { kind, number: "", scope: "", issueDate: todayISODate(), validity: kind === "quotation" ? "7-day lock" : "Active", paymentTerm: kind === "quotation" ? "N/A" : "Unpaid", amount: 0, file: undefined }
  );
  const toast = useToast();
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const short = KINDS.find((k) => k.id === d.kind)?.short;
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={item ? `Edit ${short}` : `Add ${short}`}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={() => {
              if (!d.number.trim()) return toast("Document number is required.", "error");
              onSave(d);
              onClose();
            }}
          >
            Save
          </button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Type"><Select value={d.kind} onChange={(v) => set("kind", v)} options={KINDS.map((k) => ({ value: k.id, label: k.label }))} /></Field>
        <Field label={`${short} No.`}><input className="input font-mono" value={d.number} onChange={(e) => set("number", e.target.value)} placeholder="Q-0160 / PO-… / INV/ATI/…" /></Field>
        <Field label="Scope / description" className="sm:col-span-2"><input className="input" value={d.scope} onChange={(e) => set("scope", e.target.value)} /></Field>
        <Field label="Issue date"><input type="date" className="input" value={d.issueDate} onChange={(e) => set("issueDate", e.target.value)} /></Field>
        <Field label="Amount (IDR)" hint={idr(d.amount)}>
          <input type="number" min={0} className="input tabular-nums" value={d.amount} onChange={(e) => set("amount", Math.max(0, Number(e.target.value)))} />
        </Field>
        <Field label="Validity"><Select value={d.validity} onChange={(v) => set("validity", v)} options={validityFor(d.kind)} /></Field>
        <Field label="Payment term"><Select value={d.paymentTerm} onChange={(v) => set("paymentTerm", v)} options={TERMS} /></Field>
        <div className="sm:col-span-2">
          <span className="label">PDF</span>
          {d.file ? (
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
              <span className="flex min-w-0 items-center gap-2 text-sm text-slate-700">
                <FileText className="h-4 w-4 shrink-0 text-brand-700" /> <span className="truncate">{d.file.name}</span>
                <span className="text-xs text-slate-400">{fmtBytes(d.file.size)}</span>
              </span>
              <button className="btn btn-ghost btn-sm" onClick={() => set("file", undefined)}><X className="h-3.5 w-3.5" /> Replace</button>
            </div>
          ) : (
            <Dropzone compact accept=".pdf" multiple={false} onFiles={async ([f]) => set("file", (await toFileRef(f)) as FileRef)} />
          )}
        </div>
      </div>
    </Modal>
  );
}

export function CommercialsTab({ project, highlight }: TabProps) {
  const { db, isAdmin, create, update, remove } = useStore();
  const toast = useToast();
  const approve = useApproveQuotation();
  const runApprove = (q: Commercial, amount?: number) => {
    const r = approve(q, amount);
    toast(r.message, r.ok ? "success" : "error");
    return r.ok;
  };
  const all = useMemo(() => db.commercials.filter((c) => c.projectId === project.id).sort((a, b) => b.issueDate.localeCompare(a.issueDate)), [db.commercials, project.id]);
  const hlKind = all.find((c) => c.id === highlight)?.kind;
  const [kind, setKind] = useState<CommercialKind>(hlKind ?? "quotation");
  const [form, setForm] = useState<{ open: boolean; item?: Commercial; key: number }>({ open: false, key: 0 });
  const [commentsFor, setCommentsFor] = useState<Commercial | null>(null);
  const [toDelete, setToDelete] = useState<Commercial | null>(null);
  const list = all.filter((c) => c.kind === kind);

  const poTotal = all.filter((c) => c.kind === "po").reduce((s, c) => s + c.amount, 0);
  const paid = all.filter((c) => c.kind === "invoice" && (c.paymentTerm === "100% Paid" || c.paymentTerm === "50% DP Paid")).reduce((s, c) => s + c.amount, 0);
  const overdue = all.filter((c) => c.kind === "invoice" && c.paymentTerm === "Overdue").reduce((s, c) => s + c.amount, 0);

  const label = (c: { kind: CommercialKind }) => KINDS.find((k) => k.id === c.kind)?.short ?? "";

  const save = (d: Draft, existing?: Commercial) => {
    // Approving a quotation (or editing an approved one) creates / syncs its PO.
    if (existing && existing.kind === "quotation" && d.kind === "quotation" && d.validity === "Approved") {
      const { validity: _v, amount, ...rest } = d;
      void _v;
      update("commercials", existing.id, { ...rest, updatedAt: nowISO() });
      runApprove({ ...existing, ...rest }, amount);
      return;
    }
    if (existing) {
      const ch: string[] = [];
      if (existing.amount !== d.amount) ch.push(`amount ${idr(d.amount)}`);
      if (existing.paymentTerm !== d.paymentTerm) ch.push(`payment ${d.paymentTerm}`);
      if (existing.validity !== d.validity) ch.push(`validity ${d.validity}`);
      if (existing.file?.name !== d.file?.name) ch.push(d.file ? "PDF attached" : "PDF removed");
      update("commercials", existing.id, { ...d, updatedAt: nowISO() }, mkLog(project, "commercials", {
        category: "Commercials",
        entityType: "commercial",
        entityId: existing.id,
        actionLabel: `${label(d)} updated`,
        description: `${d.number} — ${ch.join(", ") || "details updated"}`,
      }));
      toast("Saved.");
    } else {
      const c: Commercial = { ...d, id: uid("cm"), projectId: project.id, updatedAt: nowISO() };
      create("commercials", c, mkLog(project, "commercials", {
        category: "Commercials",
        entityType: "commercial",
        entityId: c.id,
        actionLabel: c.kind === "quotation" ? "Quotation issued" : c.kind === "po" ? "PO recorded" : "Invoice issued",
        description: `${c.number} — ${idr(c.amount)}${c.kind === "quotation" ? ` (${c.validity})` : ` · ${c.paymentTerm}`}`,
      }));
      setKind(c.kind);
      if (c.kind === "quotation" && c.validity === "Approved") runApprove(c);
      else toast("Added.");
    }
  };

  const quick = (c: Commercial, patch: Partial<Commercial>, what: string) =>
    update("commercials", c.id, { ...patch, updatedAt: nowISO() }, mkLog(project, "commercials", {
      category: "Commercials",
      entityType: "commercial",
      entityId: c.id,
      actionLabel: patch.paymentTerm ? "Payment status updated" : `${label(c)} updated`,
      description: `${c.number} → ${what}`,
    }));

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["PO value", idr(poTotal), "text-slate-900"],
          ["Paid", idr(paid), "text-emerald-700"],
          ["Outstanding", idr(Math.max(0, poTotal - paid)), overdue ? "text-red-600" : "text-amber-700"],
        ].map(([k, v, c]) => (
          <div key={k} className="card px-4 py-3">
            <div className="text-xs text-slate-500">{k}</div>
            <div className={cn("mt-0.5 text-lg font-semibold tabular-nums", c)}>{v}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <UnderlineTabs
          layoutId="commercial-kind"
          value={kind}
          onChange={setKind}
          tabs={KINDS.map((k) => ({ id: k.id, label: k.label, count: all.filter((c) => c.kind === k.id).length }))}
          className="flex-1 border-b-0"
        />
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => setForm({ open: true, key: Date.now() })}>
            <Plus className="h-4 w-4" /> Add Quote / PO / Invoice
          </button>
        )}
      </div>

      {list.length === 0 ? (
        <Empty icon={Receipt} title={`No ${KINDS.find((k) => k.id === kind)?.label.toLowerCase()}`} />
      ) : (
        <div className="card scrollbar-thin overflow-x-auto">
          <table className="w-full min-w-[980px]">
            <thead className="border-b border-slate-100 bg-slate-50/60">
              <tr>
                <th className="th">{label({ kind })} No.</th>
                <th className="th">Scope / Description</th>
                <th className="th">Issue Date</th>
                <th className="th">Validity</th>
                <th className="th">Payment</th>
                <th className="th text-right">Amount</th>
                <th className="th">PDF</th>
                <th className="th" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((c) => {
                const cc = db.comments.filter((x) => x.entityType === "commercial" && x.entityId === c.id).length;
                return (
                  <tr key={c.id} id={`hl-${c.id}`} className={cn("transition hover:bg-slate-50/60", hlClass(highlight, c.id))}>
                    <td className="td whitespace-nowrap font-mono text-xs font-semibold text-slate-800">{c.number}</td>
                    <td className="td max-w-[280px]"><span className="line-clamp-2">{c.scope}</span></td>
                    <td className="td whitespace-nowrap text-xs">{fmtDate(c.issueDate)}</td>
                    <td className="td">
                      {isAdmin ? (
                        <select value={c.validity} onChange={(e) =>
                            c.kind === "quotation" && e.target.value === "Approved"
                              ? runApprove(c)
                              : quick(c, { validity: e.target.value as Validity }, `validity ${e.target.value}`)
                          } className="input h-8 w-[112px] text-xs">
                          {validityFor(c.kind).map((v) => <option key={v}>{v}</option>)}
                        </select>
                      ) : (
                        <StatusPill status={c.validity} />
                      )}
                    </td>
                    <td className="td">
                      {isAdmin ? (
                        <select value={c.paymentTerm} onChange={(e) => quick(c, { paymentTerm: e.target.value as PaymentTerm }, e.target.value)} className="input h-8 w-[124px] text-xs">
                          {TERMS.map((v) => <option key={v}>{v}</option>)}
                        </select>
                      ) : (
                        <StatusPill status={c.paymentTerm} />
                      )}
                    </td>
                    <td className="td whitespace-nowrap text-right font-medium tabular-nums">{idr(c.amount)}</td>
                    <td className="td"><FileActions file={c.file} title={c.number} size="xs" /></td>
                    <td className="td">
                      <div className="flex items-center justify-end gap-0.5">
                        <button className="btn btn-ghost btn-sm h-7 px-2" onClick={() => setCommentsFor(c)}>
                          <MessageSquare className="h-3.5 w-3.5" /> <span className="text-[11px]">{cc}</span>
                        </button>
                        {isAdmin && (
                          <>
                            <button className="btn btn-ghost btn-sm h-7 px-1.5" onClick={() => setForm({ open: true, item: c, key: Date.now() })} title="Edit"><Pencil className="h-3.5 w-3.5" /></button>
                            <button className="btn btn-ghost btn-sm h-7 px-1.5 text-red-500" onClick={() => setToDelete(c)} title="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <CommercialForm key={form.key} open={form.open} item={form.item} kind={kind} onClose={() => setForm((f) => ({ ...f, open: false }))} onSave={(d) => save(d, form.item)} />

      <Drawer open={!!commentsFor} onClose={() => setCommentsFor(null)} title={commentsFor?.number} subtitle={commentsFor?.scope}>
        {commentsFor && (
          <CommentThread
            compact
            entityType="commercial"
            entityId={commentsFor.id}
            clientId={project.clientId}
            projectId={project.id}
            contextLabel={commentsFor.number}
            targetUrl={`/projects/${project.id}?tab=commercials&highlight=${commentsFor.id}`}
          />
        )}
      </Drawer>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete record?"
        message={`${toDelete?.number} will be removed.`}
        onConfirm={() => {
          if (!toDelete) return;
          remove("commercials", toDelete.id, mkLog(project, "commercials", {
            category: "Commercials",
            entityType: "commercial",
            entityId: toDelete.id,
            actionLabel: `${label(toDelete)} deleted`,
            description: `${toDelete.number} deleted`,
          }));
          toast("Deleted.");
        }}
      />
    </div>
  );
}
