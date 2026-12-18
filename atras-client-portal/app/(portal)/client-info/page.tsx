"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Building2, Globe, Mail, MapPin, Pencil, Phone, Plus, StickyNote, Trash2, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Empty } from "@/components/ui/Empty";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { ChipTabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { useStore } from "@/lib/store";
import type { Client, PIC } from "@/lib/types";
import { fmtWIB, initials, nowISO, uid } from "@/lib/utils";

function EditClientModal({ client, open, onClose }: { client: Client; open: boolean; onClose: () => void }) {
  const { update } = useStore();
  const toast = useToast();
  const [d, setD] = useState<Client>(client);
  useEffect(() => {
    if (open) setD(client);
  }, [open, client]);
  const set = <K extends keyof Client>(k: K, v: Client[K]) => setD((x) => ({ ...x, [k]: v }));
  const setPic = (id: string, patch: Partial<PIC>) => set("pics", d.pics.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Edit Client Info"
      subtitle={client.name}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={() => {
              if (!d.name.trim()) return toast("Company name is required.", "error");
              const { id: _id, ...patch } = d;
              void _id;
              update("clients", client.id, patch, {
                category: "Projects",
                entityType: "client",
                entityId: client.id,
                projectId: null,
                clientId: client.id,
                actionLabel: "Client info updated",
                description: `${d.name} profile / PIC contacts updated`,
                targetUrl: "/client-info",
              });
              toast("Client info saved.");
              onClose();
            }}
          >
            Save
          </button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Company name" className="sm:col-span-2"><input className="input" value={d.name} onChange={(e) => set("name", e.target.value)} /></Field>
        <Field label="Industry"><input className="input" value={d.industry} onChange={(e) => set("industry", e.target.value)} /></Field>
        <Field label="Website"><input className="input" value={d.website} onChange={(e) => set("website", e.target.value)} /></Field>
        <Field label="Site address" className="sm:col-span-2"><input className="input" value={d.address} onChange={(e) => set("address", e.target.value)} /></Field>
        <Field label="Phone"><input className="input" value={d.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
        <Field label="Email"><input className="input" value={d.email} onChange={(e) => set("email", e.target.value)} /></Field>
        <div className="sm:col-span-2">
          <div className="mb-1 flex items-center justify-between">
            <span className="label mb-0">PIC contacts</span>
            <button className="btn btn-ghost btn-sm" onClick={() => set("pics", [...d.pics, { id: uid("pic"), name: "", role: "", email: "", phone: "" }])}><Plus className="h-3.5 w-3.5" /> Add PIC</button>
          </div>
          <div className="space-y-2">
            {d.pics.map((p) => (
              <div key={p.id} className="grid grid-cols-[1fr_1fr_1fr_1fr_32px] gap-2">
                <input className="input" placeholder="Name" value={p.name} onChange={(e) => setPic(p.id, { name: e.target.value })} />
                <input className="input" placeholder="Role" value={p.role} onChange={(e) => setPic(p.id, { role: e.target.value })} />
                <input className="input" placeholder="Email" value={p.email} onChange={(e) => setPic(p.id, { email: e.target.value })} />
                <input className="input" placeholder="Phone" value={p.phone} onChange={(e) => setPic(p.id, { phone: e.target.value })} />
                <button className="btn btn-ghost h-9 px-1.5 text-slate-400 hover:text-red-500" onClick={() => set("pics", d.pics.filter((x) => x.id !== p.id))}><X className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function ClientInfoPage() {
  const { clients, activeClientId, isAdmin, update } = useStore();
  const toast = useToast();
  const [picked, setPicked] = useState<string>("");
  const [editOpen, setEditOpen] = useState(false);
  const [note, setNote] = useState("");

  const id = activeClientId !== "all" ? activeClientId : picked || clients[0]?.id;
  const client = clients.find((c) => c.id === id);
  if (!client) return <Empty icon={Building2} title="No client selected" />;

  const saveNotes = (siteNotes: Client["siteNotes"], label: string, desc: string) =>
    update("clients", client.id, { siteNotes }, { category: "Projects", entityType: "client", entityId: client.id, projectId: null, clientId: client.id, actionLabel: label, description: desc, targetUrl: "/client-info" });

  return (
    <div>
      <PageHeader
        eyebrow="Client Information"
        title={client.name}
        subtitle={client.industry}
        actions={isAdmin && <button className="btn btn-primary" onClick={() => setEditOpen(true)}><Pencil className="h-4 w-4" /> Edit Info</button>}
      />
      {isAdmin && activeClientId === "all" && clients.length > 1 && (
        <ChipTabs layoutId="client-pick" value={client.id} onChange={setPicked} tabs={clients.map((c) => ({ id: c.id, label: c.name }))} className="mb-4" />
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-1">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-900 text-sm font-bold text-white">{initials(client.name)}</div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-slate-900">{client.name}</div>
              <div className="text-xs text-slate-500">{client.industry || "—"}</div>
            </div>
          </div>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" /><span className="text-slate-700">{client.address || "—"}</span></div>
            <div className="flex gap-2.5"><Globe className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" /><span className="text-slate-700">{client.website || "—"}</span></div>
            <div className="flex gap-2.5"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" /><span className="text-slate-700">{client.phone || "—"}</span></div>
            <div className="flex gap-2.5"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" /><span className="text-slate-700">{client.email || "—"}</span></div>
          </dl>
          <p className="mt-5 text-[11px] text-slate-400">Client since {fmtWIB(client.createdAt)}</p>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <div className="card p-5">
            <h3 className="mb-3 text-sm font-semibold text-slate-900">PIC Contacts</h3>
            {client.pics.length === 0 ? (
              <p className="text-xs text-slate-400">No contacts yet.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {client.pics.map((p) => (
                  <div key={p.id} className="flex gap-3 rounded-xl border border-slate-100 p-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-800"><UserRound className="h-4 w-4" /></span>
                    <div className="min-w-0 text-sm">
                      <div className="font-medium text-slate-800">{p.name || "—"}</div>
                      <div className="text-xs text-slate-500">{p.role}</div>
                      {p.email && <div className="truncate text-xs text-brand-700">{p.email}</div>}
                      {p.phone && <div className="text-xs text-slate-500">{p.phone}</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900"><StickyNote className="h-4 w-4 text-brand-700" /> Active Site Notes</h3>
            <div className="space-y-2">
              {client.siteNotes.length === 0 && <p className="text-xs text-slate-400">No site notes.</p>}
              <AnimatePresence initial={false}>
                {[...client.siteNotes].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((n) => (
                  <motion.div key={n.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -10 }} className="flex items-start gap-3 rounded-lg border-l-2 border-brand-600 bg-brand-50/40 px-3 py-2.5">
                    <div className="flex-1">
                      <p className="text-sm text-slate-700">{n.text}</p>
                      <p className="mt-1 text-[10px] text-slate-400">{fmtWIB(n.createdAt)}</p>
                    </div>
                    {isAdmin && (
                      <button
                        className="btn btn-ghost btn-sm h-7 px-1.5 text-slate-400 hover:text-red-500"
                        onClick={() => {
                          saveNotes(client.siteNotes.filter((x) => x.id !== n.id), "Site note removed", `Site note removed for ${client.name}`);
                          toast("Note removed.");
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            {isAdmin && (
              <div className="mt-3 flex gap-2">
                <input className="input" placeholder="Add a site note (access hours, loading dock rules…)" value={note} onChange={(e) => setNote(e.target.value)} />
                <button
                  className="btn btn-primary"
                  disabled={!note.trim()}
                  onClick={() => {
                    saveNotes([...client.siteNotes, { id: uid("sn"), text: note.trim(), createdAt: nowISO() }], "Site note added", `"${note.trim().slice(0, 70)}"`);
                    setNote("");
                    toast("Site note added.");
                  }}
                >
                  <Plus className="h-4 w-4" /> Add
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <EditClientModal client={client} open={editOpen} onClose={() => setEditOpen(false)} />
    </div>
  );
}
