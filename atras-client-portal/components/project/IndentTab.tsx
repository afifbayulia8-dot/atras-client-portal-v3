"use client";

import { MessageSquare, Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { CommentThread } from "@/components/CommentThread";
import { StatusPill } from "@/components/ui/Badge";
import { Empty } from "@/components/ui/Empty";
import { Field, Select } from "@/components/ui/Field";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { Progress } from "@/components/ui/Progress";
import { ChipTabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { useStore } from "@/lib/store";
import type { IndentItem, IndentStatus } from "@/lib/types";
import { cn, fmtDate, fmtWIB, nowISO, uid } from "@/lib/utils";
import { hlClass, mkLog, type TabProps } from "./shared";

const STATUSES: IndentStatus[] = ["Indented", "In Transit", "Staging", "Delivered", "Installed"];
const isDone = (s: IndentStatus) => s === "Delivered" || s === "Installed";

type Draft = Omit<IndentItem, "id" | "projectId" | "updatedAt">;
const empty = (poRef = ""): Draft => ({ name: "", brand: "", model: "", sku: "", poRef, qty: 1, tier: "Tier 1", status: "Indented", eta: "", notes: "" });

function ItemForm({ open, onClose, item, onSave, poRef }: { open: boolean; onClose: () => void; item?: IndentItem; onSave: (d: Draft) => void; poRef: string }) {
  const [d, setD] = useState<Draft>(item ? { ...item } : empty(poRef));
  const toast = useToast();
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={item ? "Edit Indent Item" : "Add Indent Item"}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={() => {
              if (!d.name.trim() && !d.model.trim()) return toast("Item name or model is required.", "error");
              onSave(d);
              onClose();
            }}
          >
            Save
          </button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Item name" className="sm:col-span-3"><input className="input" value={d.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Access Switch 48-port PoE+" /></Field>
        <Field label="Brand"><input className="input" value={d.brand} onChange={(e) => set("brand", e.target.value)} /></Field>
        <Field label="Model"><input className="input" value={d.model} onChange={(e) => set("model", e.target.value)} /></Field>
        <Field label="SKU"><input className="input font-mono" value={d.sku} onChange={(e) => set("sku", e.target.value)} /></Field>
        <Field label="PO Ref"><input className="input font-mono" value={d.poRef} onChange={(e) => set("poRef", e.target.value)} /></Field>
        <Field label="Qty"><input type="number" min={1} className="input" value={d.qty} onChange={(e) => set("qty", Math.max(1, Number(e.target.value)))} /></Field>
        <Field label="Tier"><Select value={d.tier} onChange={(v) => set("tier", v)} options={["Tier 1", "Tier 2"] as const} /></Field>
        <Field label="Status"><Select value={d.status} onChange={(v) => set("status", v)} options={STATUSES} /></Field>
        <Field label="ETA"><input type="date" className="input" value={d.eta} onChange={(e) => set("eta", e.target.value)} /></Field>
        <Field label="Staging notes" className="sm:col-span-3"><textarea className="textarea" rows={3} value={d.notes} onChange={(e) => set("notes", e.target.value)} /></Field>
      </div>
    </Modal>
  );
}

export function IndentTab({ project, highlight }: TabProps) {
  const { db, isAdmin, create, update, remove } = useStore();
  const toast = useToast();
  const all = useMemo(() => db.indentItems.filter((i) => i.projectId === project.id), [db.indentItems, project.id]);
  const [filter, setFilter] = useState<"All" | IndentStatus>("All");
  const [q, setQ] = useState("");
  const [form, setForm] = useState<{ open: boolean; item?: IndentItem; key: number }>({ open: false, key: 0 });
  const [detail, setDetail] = useState<IndentItem | null>(null);
  const [toDelete, setToDelete] = useState<IndentItem | null>(null);

  const list = all.filter(
    (i) => (filter === "All" || i.status === filter) && (!q || [i.name, i.brand, i.model, i.sku, i.poRef].join(" ").toLowerCase().includes(q.toLowerCase()))
  );
  const delivered = all.filter((i) => isDone(i.status)).length;
  const label = (i: IndentItem) => `${i.brand} ${i.model}`.trim() || i.name;

  const setStatus = (i: IndentItem, status: IndentStatus) => {
    if (status === i.status) return;
    update("indentItems", i.id, { status, updatedAt: nowISO() }, mkLog(project, "indent-items", {
      category: "Indent",
      entityType: "indent",
      entityId: i.id,
      actionLabel: isDone(status) ? (status === "Installed" ? "Indent installed" : "Indent received") : "Indent status updated",
      description: `${label(i)} → ${status}`,
    }));
    toast(`${label(i)} → ${status}`);
  };

  const save = (d: Draft, existing?: IndentItem) => {
    if (existing) {
      update("indentItems", existing.id, { ...d, updatedAt: nowISO() }, mkLog(project, "indent-items", {
        category: "Indent",
        entityType: "indent",
        entityId: existing.id,
        actionLabel: existing.status !== d.status && isDone(d.status) ? "Indent received" : "Indent item updated",
        description: `${d.brand} ${d.model}`.trim() + (existing.status !== d.status ? ` → ${d.status}` : " details updated"),
      }));
      toast("Item updated.");
    } else {
      const item: IndentItem = { ...d, id: uid("ii"), projectId: project.id, updatedAt: nowISO() };
      create("indentItems", item, mkLog(project, "indent-items", {
        category: "Indent",
        entityType: "indent",
        entityId: item.id,
        actionLabel: "Indent item added",
        description: `${item.qty}× ${label(item)} (${item.tier}, ${item.status})`,
      }));
      toast("Item added.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-4 p-4">
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-brand-50 p-2 text-brand-800"><Package className="h-4 w-4" /></span>
          <div>
            <div className="text-xs text-slate-500">Delivered vs. indented</div>
            <div className="text-lg font-semibold tabular-nums text-slate-900">
              {delivered} <span className="text-sm font-medium text-slate-400">/ {all.length} items</span>
            </div>
          </div>
        </div>
        <Progress value={all.length ? (delivered / all.length) * 100 : 0} showLabel className="min-w-[200px] flex-1" />
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((s) => (
            <span key={s} className="text-[11px] text-slate-500">
              <StatusPill status={s} /> <b className="ml-0.5 tabular-nums text-slate-700">{all.filter((i) => i.status === s).length}</b>
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ChipTabs layoutId="indent-filter" value={filter} onChange={setFilter} tabs={(["All", ...STATUSES] as const).map((s) => ({ id: s, label: s }))} />
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="input w-56 pl-9" placeholder="Search item, SKU, PO…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => setForm({ open: true, key: Date.now() })}>
              <Plus className="h-4 w-4" /> Add Item
            </button>
          )}
        </div>
      </div>

      {list.length === 0 ? (
        <Empty icon={Package} title="No indent items" hint={isAdmin ? "Add items from the PO to track delivery." : "Items will appear once procurement starts."} />
      ) : (
        <div className="card scrollbar-thin overflow-x-auto">
          <table className="w-full min-w-[960px]">
            <thead className="border-b border-slate-100 bg-slate-50/60">
              <tr>
                <th className="th">Item / Brand / Model</th>
                <th className="th">SKU</th>
                <th className="th">PO Ref</th>
                <th className="th text-right">Qty</th>
                <th className="th">Tier</th>
                <th className="th">Status</th>
                <th className="th">ETA</th>
                <th className="th">Updated</th>
                <th className="th" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((i) => {
                const cc = db.comments.filter((c) => c.entityType === "indent" && c.entityId === i.id).length;
                return (
                  <tr key={i.id} id={`hl-${i.id}`} onClick={() => setDetail(i)} className={cn("row-press", hlClass(highlight, i.id))}>
                    <td className="td">
                      <div className="font-medium text-slate-800">{i.name || i.model}</div>
                      <div className="text-xs text-slate-500">{i.brand} · {i.model}</div>
                    </td>
                    <td className="td font-mono text-xs">{i.sku || "—"}</td>
                    <td className="td font-mono text-xs">{i.poRef || "—"}</td>
                    <td className="td text-right tabular-nums">{i.qty}</td>
                    <td className="td"><StatusPill status={i.tier} /></td>
                    <td className="td" onClick={(e) => isAdmin && e.stopPropagation()}>
                      {isAdmin ? (
                        <select value={i.status} onChange={(e) => setStatus(i, e.target.value as IndentStatus)} className="input h-8 w-[130px] text-xs">
                          {STATUSES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      ) : (
                        <StatusPill status={i.status} />
                      )}
                    </td>
                    <td className="td whitespace-nowrap text-xs">{fmtDate(i.eta)}</td>
                    <td className="td whitespace-nowrap text-xs text-slate-500">{fmtWIB(i.updatedAt)}</td>
                    <td className="td" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-0.5">
                        <button className="btn btn-ghost btn-sm h-7 px-1.5" onClick={() => setDetail(i)} title="Comments">
                          <MessageSquare className="h-3.5 w-3.5" />
                          {cc > 0 && <span className="text-[10px] tabular-nums">{cc}</span>}
                        </button>
                        {isAdmin && (
                          <>
                            <button className="btn btn-ghost btn-sm h-7 px-1.5" onClick={() => setForm({ open: true, item: i, key: Date.now() })} title="Edit"><Pencil className="h-3.5 w-3.5" /></button>
                            <button className="btn btn-ghost btn-sm h-7 px-1.5 text-red-500" onClick={() => setToDelete(i)} title="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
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

      <ItemForm key={form.key} open={form.open} item={form.item} poRef={project.poRefs[0] ?? ""} onClose={() => setForm((f) => ({ ...f, open: false }))} onSave={(d) => save(d, form.item)} />

      <Modal open={!!detail} onClose={() => setDetail(null)} size="lg" title={detail?.name || detail?.model} subtitle={detail ? `${detail.brand} · ${detail.model} · ${detail.sku}` : undefined}>
        {detail && (() => {
          const cur = all.find((x) => x.id === detail.id) ?? detail;
          return (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ["Status", <StatusPill key="s" status={cur.status} />],
                  ["Tier", <StatusPill key="t" status={cur.tier} />],
                  ["Qty", cur.qty],
                  ["PO Ref", <span key="p" className="font-mono text-xs">{cur.poRef}</span>],
                  ["ETA", fmtDate(cur.eta)],
                  ["Updated", fmtWIB(cur.updatedAt)],
                ].map(([k, v]) => (
                  <div key={String(k)} className="rounded-lg bg-slate-50 px-3 py-2">
                    <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{k}</div>
                    <div className="mt-0.5 text-sm text-slate-800">{v}</div>
                  </div>
                ))}
              </div>
              <div>
                <div className="label">Staging notes</div>
                <p className="rounded-lg border border-slate-100 bg-white px-3 py-2 text-sm text-slate-600">{cur.notes || "—"}</p>
              </div>
              <CommentThread
                compact
                title="Item Comments"
                entityType="indent"
                entityId={cur.id}
                clientId={project.clientId}
                projectId={project.id}
                contextLabel={label(cur)}
                targetUrl={`/projects/${project.id}?tab=indent-items&highlight=${cur.id}`}
              />
            </div>
          );
        })()}
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete indent item?"
        message={`${toDelete ? label(toDelete) : ""} will be removed.`}
        onConfirm={() => {
          if (!toDelete) return;
          remove("indentItems", toDelete.id, mkLog(project, "indent-items", {
            category: "Indent",
            entityType: "indent",
            entityId: toDelete.id,
            actionLabel: "Indent item deleted",
            description: `${label(toDelete)} removed`,
          }));
          toast("Item deleted.");
        }}
      />
    </div>
  );
}
