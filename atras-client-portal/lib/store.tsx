"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Activity, ActivityCategory, Client, Comment, DB, EntityType, Phase, Project, User } from "./types";
import { DB_VERSION, seedDB } from "./seed";
import { nowISO, uid } from "./utils";
import { useToast } from "@/components/ui/Toast";

const STORAGE_KEY = "atras-portal-db";
const SESSION_KEY = "atras-portal-session";
const CLIENT_KEY = "atras-portal-active-client";

export type CollKey = Exclude<keyof DB, "version">;
export type Item<K extends CollKey> = DB[K][number];

export interface LogInput {
  category: ActivityCategory;
  entityType: EntityType;
  entityId: string;
  projectId: string | null;
  clientId?: string;
  actionLabel: string;
  description: string;
  targetUrl: string;
}

/** Collections a `client` may create. Everything else is super_admin only. */
const CLIENT_CREATABLE: CollKey[] = ["comments", "rfqs"];

interface StoreCtx {
  ready: boolean;
  db: DB;
  user: User | null;
  isAdmin: boolean;
  activeClientId: string; // client id or "all"
  setActiveClientId: (id: string) => void;
  login: (email: string, password: string) => User | null;
  logout: () => void;
  clients: Client[]; // clients visible to the user
  projects: Project[]; // projects in the active scope
  getProject: (id: string) => Project | undefined;
  canAccessProject: (p?: Project) => boolean;
  clientName: (id: string) => string;
  clientShort: (id: string) => string;
  projectProgress: (projectId: string) => number;
  create: <K extends CollKey>(key: K, item: Item<K>, log?: LogInput) => boolean;
  update: <K extends CollKey>(key: K, id: string, patch: Partial<Item<K>>, log?: LogInput) => boolean;
  remove: <K extends CollKey>(key: K, id: string, log?: LogInput) => boolean;
  replaceMany: <K extends CollKey>(key: K, items: Item<K>[]) => boolean;
  addComment: (c: Omit<Comment, "id" | "createdAt" | "authorName" | "authorRole">, contextLabel: string, targetUrl: string) => void;
  log: (l: LogInput) => void;
  lastSeenAt: string;
  markSeen: () => void;
  resetDemo: () => void;
}

const Ctx = createContext<StoreCtx | null>(null);

const PHASE_WEIGHT: Record<Phase["status"], number> = { "Not Started": 0, "In Progress": 0.5, Blocked: 0.25, Completed: 1 };

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const toast = useToast();
  const [ready, setReady] = useState(false);
  const [db, setDb] = useState<DB>(() => seedDB());
  const [userId, setUserId] = useState<string | null>(null);
  const [activeClientId, setActiveClientIdState] = useState<string>("all");
  const [lastSeenAt, setLastSeenAt] = useState<string>(new Date(0).toISOString());
  const quotaWarned = useRef(false);

  // hydrate
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DB;
        if (parsed.version === DB_VERSION) setDb(parsed);
      }
      const sid = localStorage.getItem(SESSION_KEY);
      if (sid) setUserId(sid);
      const ac = localStorage.getItem(CLIENT_KEY);
      if (ac) setActiveClientIdState(ac);
      if (sid) setLastSeenAt(localStorage.getItem(`atras-seen-${sid}`) || new Date(0).toISOString());
    } catch {
      /* ignore corrupted storage */
    }
    setReady(true);
  }, []);

  // persist
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      if (!quotaWarned.current) {
        quotaWarned.current = true;
        toast("Browser storage is full — large uploads in demo mode may not persist after reload.", "error");
      }
    }
  }, [db, ready, toast]);

  const user = useMemo(() => db.users.find((u) => u.id === userId) ?? null, [db.users, userId]);
  const isAdmin = user?.role === "super_admin";

  const effectiveClientId = isAdmin ? activeClientId : user?.clientId ?? "__none__";

  const setActiveClientId = useCallback((id: string) => {
    setActiveClientIdState(id);
    try {
      localStorage.setItem(CLIENT_KEY, id);
    } catch {}
  }, []);

  const login = useCallback(
    (email: string, password: string) => {
      const u = db.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.password === password);
      if (!u) return null;
      setUserId(u.id);
      try {
        localStorage.setItem(SESSION_KEY, u.id);
        setLastSeenAt(localStorage.getItem(`atras-seen-${u.id}`) || new Date(0).toISOString());
      } catch {}
      if (u.role === "client" && u.clientId) setActiveClientIdState(u.clientId);
      return u;
    },
    [db.users]
  );

  const logout = useCallback(() => {
    setUserId(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {}
  }, []);

  const clients = useMemo(() => {
    if (!user) return [];
    if (isAdmin) return db.clients;
    return db.clients.filter((c) => c.id === user.clientId);
  }, [db.clients, user, isAdmin]);

  const projects = useMemo(() => {
    if (!user) return [];
    return db.projects
      .filter((p) => (effectiveClientId === "all" ? isAdmin : p.clientId === effectiveClientId))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [db.projects, user, isAdmin, effectiveClientId]);

  const canAccessProject = useCallback(
    (p?: Project) => {
      if (!p || !user) return false;
      return isAdmin || p.clientId === user.clientId;
    },
    [user, isAdmin]
  );

  const getProject = useCallback((id: string) => db.projects.find((p) => p.id === id), [db.projects]);
  const clientName = useCallback((id: string) => db.clients.find((c) => c.id === id)?.name ?? "—", [db.clients]);
  const clientShort = useCallback(
    (id: string) => {
      const c = db.clients.find((x) => x.id === id);
      if (!c) return "—";
      return c.shortName || /\(([^)]+)\)/.exec(c.name)?.[1] || c.name.replace(/^PT\.?\s*/i, "").split(" ").slice(0, 2).join(" ");
    },
    [db.clients]
  );

  const projectProgress = useCallback(
    (projectId: string) => {
      const phases = db.phases.filter((p) => p.projectId === projectId);
      if (!phases.length) return 0;
      const sum = phases.reduce((s, p) => s + PHASE_WEIGHT[p.status], 0);
      return Math.round((sum / phases.length) * 100);
    },
    [db.phases]
  );

  const buildActivity = useCallback(
    (l: LogInput): Activity | null => {
      if (!user) return null;
      const projectClient = l.projectId ? db.projects.find((p) => p.id === l.projectId)?.clientId : undefined;
      return {
        id: uid("ac"),
        clientId: l.clientId ?? projectClient ?? user.clientId ?? "",
        projectId: l.projectId,
        entityType: l.entityType,
        entityId: l.entityId,
        category: l.category,
        actorName: user.name,
        actorRole: user.role,
        actionLabel: l.actionLabel,
        description: l.description,
        timestamp: nowISO(),
        targetUrl: l.targetUrl,
      };
    },
    [user, db.projects]
  );

  /** Applies a mutation, appends an activity log entry and bumps the project's updatedAt. */
  const commit = useCallback(
    (mut: (d: DB) => DB, l?: LogInput) => {
      setDb((prev) => {
        let next = mut(prev);
        if (l) {
          const a = buildActivity(l);
          if (a) next = { ...next, activity: [a, ...next.activity] };
          if (l.projectId) {
            const ts = nowISO();
            next = { ...next, projects: next.projects.map((p) => (p.id === l.projectId ? { ...p, updatedAt: ts } : p)) };
          }
        }
        return next;
      });
    },
    [buildActivity]
  );

  const deny = useCallback(() => {
    toast("You don't have permission to do that.", "error");
    return false;
  }, [toast]);

  const create = useCallback(
    <K extends CollKey>(key: K, item: Item<K>, l?: LogInput) => {
      if (!user) return false;
      if (!isAdmin) {
        const photoOk =
          key === "photos" &&
          (() => {
            const pr = db.projects.find((p) => p.id === (item as { projectId?: string }).projectId);
            return !!pr?.clientPhotoUpload && pr.clientId === user.clientId;
          })();
        if (!CLIENT_CREATABLE.includes(key) && !photoOk) return deny();
        const cid = (item as { clientId?: string }).clientId;
        if (cid && cid !== user.clientId) return deny();
      }
      commit((d) => ({ ...d, [key]: [item, ...(d[key] as Item<K>[])] }), l);
      return true;
    },
    [user, isAdmin, commit, deny, db.projects]
  );

  const update = useCallback(
    <K extends CollKey>(key: K, id: string, patch: Partial<Item<K>>, l?: LogInput) => {
      if (!user) return false;
      if (!isAdmin) return deny();
      commit(
        (d) => ({
          ...d,
          [key]: (d[key] as Item<K>[]).map((x) => ((x as { id: string }).id === id ? { ...x, ...patch } : x)),
        }),
        l
      );
      return true;
    },
    [user, isAdmin, commit, deny]
  );

  const remove = useCallback(
    <K extends CollKey>(key: K, id: string, l?: LogInput) => {
      if (!user) return false;
      if (!isAdmin) return deny();
      commit((d) => ({ ...d, [key]: (d[key] as Item<K>[]).filter((x) => (x as { id: string }).id !== id) }), l);
      return true;
    },
    [user, isAdmin, commit, deny]
  );

  const replaceMany = useCallback(
    <K extends CollKey>(key: K, items: Item<K>[]) => {
      if (!isAdmin) return deny();
      commit((d) => ({ ...d, [key]: items }));
      return true;
    },
    [isAdmin, commit, deny]
  );

  const log = useCallback((l: LogInput) => commit((d) => d, l), [commit]);

  const addComment = useCallback(
    (c: Omit<Comment, "id" | "createdAt" | "authorName" | "authorRole">, contextLabel: string, targetUrl: string) => {
      if (!user) return;
      if (!isAdmin && c.clientId !== user.clientId) {
        deny();
        return;
      }
      const comment: Comment = { ...c, id: uid("cmt"), createdAt: nowISO(), authorName: user.name, authorRole: user.role };
      const snippet = c.text.length > 60 ? `${c.text.slice(0, 60)}…` : c.text;
      commit((d) => ({ ...d, comments: [...d.comments, comment] }), {
        category: "Comments",
        entityType: "comment",
        entityId: c.entityId,
        projectId: c.projectId,
        clientId: c.clientId,
        actionLabel: isAdmin ? "Reply posted" : "Comment posted",
        description: `On ${contextLabel}: "${snippet}"`,
        targetUrl,
      });
    },
    [user, isAdmin, commit, deny]
  );

  const markSeen = useCallback(() => {
    const ts = nowISO();
    setLastSeenAt(ts);
    try {
      if (user) localStorage.setItem(`atras-seen-${user.id}`, ts);
    } catch {}
  }, [user]);

  const resetDemo = useCallback(() => {
    setDb(seedDB());
    toast("Demo data has been reset.", "success");
  }, [toast]);

  const value: StoreCtx = {
    ready,
    db,
    user,
    isAdmin,
    activeClientId: effectiveClientId,
    setActiveClientId,
    login,
    logout,
    clients,
    projects,
    getProject,
    canAccessProject,
    clientName,
    clientShort,
    projectProgress,
    create,
    update,
    remove,
    replaceMany,
    addComment,
    log,
    lastSeenAt,
    markSeen,
    resetDemo,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore must be used inside <StoreProvider>");
  return c;
}

/** Activity entries visible to the current user in the active client scope. */
export function useScopedActivity(projectId?: string) {
  const { db, user, isAdmin, activeClientId } = useStore();
  return useMemo(() => {
    if (!user) return [];
    return db.activity
      .filter((a) => {
        if (!isAdmin && a.clientId !== user.clientId) return false;
        if (isAdmin && !projectId && activeClientId !== "all" && a.clientId !== activeClientId) return false;
        if (projectId && a.projectId !== projectId) return false;
        return true;
      })
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [db.activity, user, isAdmin, activeClientId, projectId]);
}
