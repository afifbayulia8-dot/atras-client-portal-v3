"use client";

import { ActivityFeed } from "@/components/ActivityFeed";
import { useScopedActivity } from "@/lib/store";
import type { TabProps } from "./shared";

export function ActivityTab({ project }: TabProps) {
  const items = useScopedActivity(project.id);
  return (
    <div className="card p-4">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-slate-900">Project Changelog</h3>
        <p className="text-xs text-slate-500">Every change on this project, timestamped in WIB (DD MMM YYYY, HH:mm WIB).</p>
      </div>
      <ActivityFeed items={items} showProject={false} layoutId="project-activity" />
    </div>
  );
}
