"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Client, Project, ProjectStatus } from "@/lib/types";
import { useStore } from "@/lib/store";
import { nowISO, uid } from "@/lib/utils";
import { Field, Select } from "./ui/Field";
import { Modal } from "./ui/Modal";
import { useToast } from "./ui/Toast";

const STATUSES: ProjectStatus[] = ["Planning", "In Progress", "On Hold", "Completed", "Archived"];

export function ProjectFormModal({ open, onClose, project }: { open: boolean; onClose: () => void; project?: Project }) {
  const { db, activeClientId, create, update } = useStore();
  const router = useRouter();
  const toast = useToast();
  const editing = !!project;

  const [clientMode, setClientMode] = useState<"existing" | "new">("existing");
  const [clientId, setClientId] = useState("");
  const [newClientName, setNewClientName] = useState("");
  const [newClientAddress, setNewClientAddress] = useState("");
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [poRefs, setPoRefs] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("Planning");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [summary, setSummary] = useState("");

  useEffect(() => {
    if (!open) return;
    setClientMode("existing");
    setClientId(project?.clientId ?? (activeClientId !== "all" ? activeClientId : db.clients[0]?.id ?? ""));
    setNewClientName("");
    setNewClientAddress("");
    setName(project?.name ?? "");
    setLocation(project?.location ?? "");
    setPoRefs(project?.poRefs.join(", ") ?? "");
    setStatus(project?.status ?? "Planning");
    setStartDate(project?.startDate ?? "");
    setEndDate(project?.endDate ?? "");
    setSummary(project?.summary ?? "");
  }, [open, project, activeClientId, db.clients]);

  const save = () => {
    if (!name.trim()) return toast("Project name is required.", "error");
    const refs = poRefs.split(",").map((s) => s.trim()).filter(Boolean);
    if (editing && project) {
      update(
        "projects",
        project.id,
        { name: name.trim(), location, poRefs: refs, status, startDate, endDate, summary },
        {
          category: "Projects",
          entityType: "project",
          entityId: project.id,
          projectId: project.id,
          actionLabel: "Project updated",
          description: `${name.trim()} details updated${status !== project.status ? ` — status ${project.status} → ${status}` : ""}`,
          targetUrl: `/projects/${project.id}?tab=overview`,
        }
      );
      toast("Project updated.");
      onClose();
      return;
    }
    let cid = clientId;
    if (clientMode === "new") {
      if (!newClientName.trim()) return toast("Client name is required.", "error");
      const c: Client = {
        id: uid("cl"),
        name: newClientName.trim(),
        industry: "",
        address: newClientAddress,
        website: "",
        phone: "",
        email: "",
        pics: [],
        siteNotes: [],
        createdAt: nowISO(),
      };
      create("clients", c, {
        category: "Projects",
        entityType: "client",
        entityId: c.id,
        projectId: null,
        clientId: c.id,
        actionLabel: "Client created",
        description: `${c.name} added as a new client`,
        targetUrl: "/client-info",
      });
      cid = c.id;
    }
    if (!cid) return toast("Select a client.", "error");
    const id = uid("prj");
    const p: Project = {
      id,
      clientId: cid,
      name: name.trim(),
      location: location || newClientAddress,
      poRefs: refs,
      status,
      startDate,
      endDate,
      summary,
      createdAt: nowISO(),
      updatedAt: nowISO(),
    };
    create("projects", p, {
      category: "Projects",
      entityType: "project",
      entityId: id,
      projectId: id,
      clientId: cid,
      actionLabel: "Project created",
      description: `${p.name} created`,
      targetUrl: `/projects/${id}?tab=overview`,
    });
    toast("Project created.");
    onClose();
    router.push(`/projects/${id}`);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={editing ? "Edit Project" : "New Project"}
      subtitle={editing ? project?.name : "Creates the project with all tabs ready to fill."}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save}>{editing ? "Save changes" : "Create project"}</button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {!editing && (
          <div className="sm:col-span-2">
            <span className="label">Client</span>
            <div className="mb-2 inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
              {(["existing", "new"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setClientMode(m)}
                  className={`rounded-md px-3 py-1 font-medium transition active:scale-[0.97] ${clientMode === m ? "bg-white text-brand-900 shadow-sm" : "text-slate-500"}`}
                >
                  {m === "existing" ? "Existing client" : "+ New client"}
                </button>
              ))}
            </div>
            {clientMode === "existing" ? (
              <Select value={clientId} onChange={setClientId} options={db.clients.map((c) => ({ value: c.id, label: c.name }))} />
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                <input className="input" placeholder="Company name (e.g. PT. Contoh Indonesia)" value={newClientName} onChange={(e) => setNewClientName(e.target.value)} />
                <input className="input" placeholder="Company address" value={newClientAddress} onChange={(e) => setNewClientAddress(e.target.value)} />
              </div>
            )}
          </div>
        )}
        <Field label="Project name" className="sm:col-span-2">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Network Infrastructure Refresh" />
        </Field>
        <Field label="Site address">
          <input className="input" value={location} onChange={(e) => setLocation(e.target.value)} />
        </Field>
        <Field label="PO reference(s)" hint="Comma separated, optional">
          <input className="input" value={poRefs} onChange={(e) => setPoRefs(e.target.value)} placeholder="Q-0146-R1, Q-0138" />
        </Field>
        <Field label={editing ? "Status" : "Initial status"}>
          <Select value={status} onChange={setStatus} options={STATUSES} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Target start">
            <input type="date" className="input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </Field>
          <Field label="Target end">
            <input type="date" className="input" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </Field>
        </div>
        <Field label="Short summary" className="sm:col-span-2">
          <textarea className="textarea" rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}
