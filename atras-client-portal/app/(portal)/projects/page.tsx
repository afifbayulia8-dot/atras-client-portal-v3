"use client";

import { FolderKanban, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectFormModal } from "@/components/ProjectFormModal";
import { Empty } from "@/components/ui/Empty";
import { ChipTabs } from "@/components/ui/Tabs";
import { useStore } from "@/lib/store";

const FILTERS = ["All", "Planning", "In Progress", "On Hold", "Completed", "Archived"] as const;
type F = (typeof FILTERS)[number];

export default function ProjectsPage() {
  const { projects, isAdmin, activeClientId, clientName } = useStore();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<F>("All");

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return projects.filter(
      (p) =>
        (filter === "All" ? p.status !== "Archived" : p.status === filter) &&
        (!s || [p.name, p.location, ...p.poRefs, clientName(p.clientId)].join(" ").toLowerCase().includes(s))
    );
  }, [projects, q, filter, clientName]);

  return (
    <div>
      <PageHeader
        eyebrow={activeClientId === "all" ? "All Clients" : clientName(activeClientId)}
        title="Projects"
        subtitle={`${projects.length} project${projects.length === 1 ? "" : "s"} in scope`}
        actions={
          isAdmin && (
            <button onClick={() => setOpen(true)} className="btn btn-primary">
              <Plus className="h-4 w-4" /> New Project
            </button>
          )
        }
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <ChipTabs
          layoutId="proj-filter"
          value={filter}
          onChange={setFilter}
          tabs={FILTERS.map((f) => ({ id: f, label: f, count: f === "All" ? undefined : projects.filter((p) => p.status === f).length || undefined }))}
        />
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, location, PO…" className="input pl-9" />
        </div>
      </div>
      {list.length === 0 ? (
        <Empty
          icon={FolderKanban}
          title="No projects found"
          hint={isAdmin ? "Adjust the filter or create a new project." : "Try a different filter or search term."}
          action={isAdmin && <button onClick={() => setOpen(true)} className="btn btn-primary btn-sm"><Plus className="h-3.5 w-3.5" /> New Project</button>}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => (
            <ProjectCard key={p.id} project={p} showClient />
          ))}
        </div>
      )}
      <ProjectFormModal open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
