"use client";

import { Clock, MapPin } from "lucide-react";
import Link from "next/link";
import type { Project } from "@/lib/types";
import { useStore } from "@/lib/store";
import { fmtWIB } from "@/lib/utils";
import { StatusPill } from "./ui/Badge";
import { Progress } from "./ui/Progress";

export function ProjectCard({ project, showClient }: { project: Project; showClient?: boolean }) {
  const { projectProgress, clientName } = useStore();
  return (
    <Link href={`/projects/${project.id}`} className="card card-hover flex min-w-0 flex-col p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {showClient && <div className="mb-0.5 truncate text-[11px] font-medium text-brand-700">{clientName(project.clientId)}</div>}
          <h3 className="line-clamp-2 text-sm font-semibold text-slate-900">{project.name}</h3>
        </div>
        <StatusPill status={project.status} />
      </div>
      <div className="mt-2 flex items-center gap-1 text-xs text-slate-500">
        <MapPin className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{project.location}</span>
      </div>
      {project.poRefs.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {project.poRefs.map((r) => (
            <span key={r} className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600">{r}</span>
          ))}
        </div>
      )}
      <div className="mt-auto pt-4">
        <Progress value={projectProgress(project.id)} showLabel />
        <div className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
          <Clock className="h-3 w-3" /> Updated {fmtWIB(project.updatedAt)}
        </div>
      </div>
    </Link>
  );
}
