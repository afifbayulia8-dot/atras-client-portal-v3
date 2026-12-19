"use client";

import { Archive, ArrowLeft, Building2, Clock, MapPin, Pencil, ShieldAlert, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ProjectFormModal } from "@/components/ProjectFormModal";
import { ActivityTab } from "@/components/project/ActivityTab";
import { CommercialsTab } from "@/components/project/CommercialsTab";
import { DocumentsTab } from "@/components/project/DocumentsTab";
import { IndentTab } from "@/components/project/IndentTab";
import { OverviewTab } from "@/components/project/OverviewTab";
import { PermitsTab } from "@/components/project/PermitsTab";
import { PhotosTab } from "@/components/project/PhotosTab";
import { StatusPill } from "@/components/ui/Badge";
import { Empty } from "@/components/ui/Empty";
import { ConfirmDialog } from "@/components/ui/Modal";
import { FadeSlide } from "@/components/ui/Motion";
import { Progress } from "@/components/ui/Progress";
import { UnderlineTabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { useStore } from "@/lib/store";
import { fmtDate, fmtWIB } from "@/lib/utils";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "indent-items", label: "Indent Items" },
  { id: "permits", label: "Permits" },
  { id: "photos", label: "Photo Documentation" },
  { id: "documents", label: "Documents" },
  { id: "commercials", label: "Commercials" },
  { id: "activity", label: "Activity" },
] as const;
type TabId = (typeof TABS)[number]["id"];

function ProjectWorkspace() {
  const { projectId } = useParams<{ projectId: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const { db, getProject, canAccessProject, isAdmin, clientName, projectProgress, update, remove, replaceMany } = useStore();
  const project = getProject(projectId);
  const rawTab = search.get("tab") as TabId | null;
  const tab: TabId = TABS.some((t) => t.id === rawTab) ? (rawTab as TabId) : "overview";
  const highlight = search.get("highlight") ?? undefined;
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!highlight) return;
    const t = setTimeout(() => {
      document.getElementById(`hl-${highlight}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 320);
    return () => clearTimeout(t);
  }, [highlight, tab]);

  if (!project) {
    return <Empty title="Project not found" hint="It may have been deleted." action={<Link href="/projects" className="btn btn-secondary btn-sm">Back to projects</Link>} />;
  }
  if (!canAccessProject(project)) {
    return <Empty icon={ShieldAlert} title="Access denied" hint="This project belongs to another client." action={<Link href="/projects" className="btn btn-secondary btn-sm">Back to projects</Link>} />;
  }

  const counts: Partial<Record<TabId, number>> = {
    "indent-items": db.indentItems.filter((i) => i.projectId === project.id).length,
    permits: db.permits.filter((i) => i.projectId === project.id).length,
    photos: db.photos.filter((i) => i.projectId === project.id).length,
    documents: db.documents.filter((i) => i.projectId === project.id).length,
    commercials: db.commercials.filter((i) => i.projectId === project.id).length,
  };

  // Shallow URL update via the History API: Next syncs useSearchParams without
  // re-requesting this dynamic route from the server on every tab tap.
  const setTab = (t: TabId) => window.history.replaceState(null, "", `/projects/${project.id}?tab=${t}`);

  const deleteProject = () => {
    const pid = project.id;
    const keep = <T extends { projectId: string | null }>(arr: T[]) => arr.filter((x) => x.projectId !== pid);
    replaceMany("phases", keep(db.phases));
    replaceMany("indentItems", keep(db.indentItems));
    replaceMany("permits", keep(db.permits));
    replaceMany("photos", keep(db.photos));
    replaceMany("documents", keep(db.documents));
    replaceMany("commercials", keep(db.commercials));
    replaceMany("comments", keep(db.comments));
    remove("projects", pid, {
      category: "Projects",
      entityType: "project",
      entityId: pid,
      projectId: null,
      clientId: project.clientId,
      actionLabel: "Project deleted",
      description: `${project.name} and its records were deleted`,
      targetUrl: "/projects",
    });
    toast("Project deleted.");
    router.push("/projects");
  };

  const toggleArchive = () => {
    const next = project.status === "Archived" ? "In Progress" : "Archived";
    update("projects", project.id, { status: next }, {
      category: "Projects",
      entityType: "project",
      entityId: project.id,
      projectId: project.id,
      actionLabel: next === "Archived" ? "Project archived" : "Project restored",
      description: `${project.name} → ${next}`,
      targetUrl: `/projects/${project.id}?tab=overview`,
    });
    toast(next === "Archived" ? "Project archived." : "Project restored.");
  };

  const props = { project, highlight };

  return (
    <div>
      <Link href="/projects" className="-my-2 mb-1 inline-flex items-center gap-1 py-2 text-xs font-medium text-slate-500 transition hover:text-brand-800 active:scale-[0.98]">
        <ArrowLeft className="h-3.5 w-3.5" /> All projects
      </Link>

      <div className="card mb-5 p-5">
        {/* Phones: title block on top, admin actions below (never side by side) */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 sm:flex-1">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-800">
                <Building2 className="h-3 w-3" /> {clientName(project.clientId)}
              </span>
              <StatusPill status={project.status} />
              {project.poRefs.map((r) => (
                <span key={r} className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600">{r}</span>
              ))}
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">{project.name}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {project.location || "—"}</span>
              <span>{fmtDate(project.startDate)} → {fmtDate(project.endDate)}</span>
              <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Updated {fmtWIB(project.updatedAt)}</span>
            </div>
          </div>
          {isAdmin && (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button onClick={() => setEditOpen(true)} className="btn btn-secondary btn-sm"><Pencil className="h-3.5 w-3.5" /> Edit Project</button>
              <button onClick={toggleArchive} className="btn btn-secondary btn-sm" title={project.status === "Archived" ? "Restore" : "Archive"}>
                <Archive className="h-3.5 w-3.5" /> {project.status === "Archived" ? "Restore" : "Archive"}
              </button>
              <button onClick={() => setConfirmDelete(true)} className="btn btn-danger btn-sm" title="Delete project"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          )}
        </div>
        <div className="mt-4 max-w-xl">
          <div className="mb-1 flex justify-between text-[11px] font-medium text-slate-500"><span>Overall progress</span></div>
          <Progress value={projectProgress(project.id)} showLabel />
        </div>
      </div>

      <UnderlineTabs layoutId="project-tabs" value={tab} onChange={setTab} tabs={TABS.map((t) => ({ ...t, count: counts[t.id] }))} className="mb-5" />

      <FadeSlide key={tab}>
          {tab === "overview" && <OverviewTab {...props} />}
          {tab === "indent-items" && <IndentTab {...props} />}
          {tab === "permits" && <PermitsTab {...props} />}
          {tab === "photos" && <PhotosTab {...props} />}
          {tab === "documents" && <DocumentsTab {...props} />}
          {tab === "commercials" && <CommercialsTab {...props} />}
          {tab === "activity" && <ActivityTab {...props} />}
      </FadeSlide>

      <ProjectFormModal open={editOpen} onClose={() => setEditOpen(false)} project={project} />
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={deleteProject}
        title="Delete this project?"
        message={<>This permanently removes <b>{project.name}</b> with its phases, indent items, permits, photos, documents, commercials and comments. Consider archiving instead.</>}
      />
    </div>
  );
}

export default function ProjectPage() {
  return (
    <Suspense fallback={null}>
      <ProjectWorkspace />
    </Suspense>
  );
}
