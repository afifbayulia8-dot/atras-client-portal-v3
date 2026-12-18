import type { Project } from "@/lib/types";
import type { LogInput } from "@/lib/store";

export interface TabProps {
  project: Project;
  highlight?: string;
}

export const hlClass = (highlight: string | undefined, id: string) => (highlight === id ? "highlight-flash" : "");

export const mkLog = (
  project: Project,
  tab: string,
  base: Omit<LogInput, "projectId" | "clientId" | "targetUrl">
): LogInput => ({
  ...base,
  projectId: project.id,
  clientId: project.clientId,
  targetUrl: `/projects/${project.id}?tab=${tab}&highlight=${base.entityId}`,
});
