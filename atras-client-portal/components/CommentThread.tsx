"use client";

import { AnimatePresence, motion } from "framer-motion";
import { MessageSquare, Send } from "lucide-react";
import { useMemo, useState } from "react";
import type { EntityType } from "@/lib/types";
import { useStore } from "@/lib/store";
import { cn, fmtWIB, initials } from "@/lib/utils";

interface Props {
  entityType: EntityType;
  entityId: string;
  clientId: string;
  projectId: string | null;
  contextLabel: string;
  targetUrl: string;
  title?: string;
  compact?: boolean;
}

export function CommentThread({ entityType, entityId, clientId, projectId, contextLabel, targetUrl, title = "Comments", compact }: Props) {
  const { db, addComment, isAdmin } = useStore();
  const [text, setText] = useState("");
  const comments = useMemo(
    () => db.comments.filter((c) => c.entityType === entityType && c.entityId === entityId).sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [db.comments, entityType, entityId]
  );

  const submit = () => {
    const t = text.trim();
    if (!t) return;
    addComment({ entityType, entityId, clientId, projectId, text: t }, contextLabel, targetUrl);
    setText("");
  };

  return (
    <div className={cn(!compact && "card p-4")}>
      <div className="mb-3 flex items-center gap-2">
        <MessageSquare className="h-4 w-4 text-brand-700" />
        <h4 className="text-sm font-semibold text-slate-800">{title}</h4>
        <span className="rounded-full bg-slate-100 px-1.5 text-[10px] font-semibold text-slate-500">{comments.length}</span>
      </div>
      <div className="space-y-3">
        {comments.length === 0 && <p className="text-xs text-slate-400">No comments yet. Start the conversation.</p>}
        <AnimatePresence initial={false}>
          {comments.map((c) => {
            const admin = c.authorRole === "super_admin";
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="flex gap-2.5"
              >
                <div
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold",
                    admin ? "bg-brand-900 text-white" : "bg-slate-200 text-slate-700"
                  )}
                >
                  {initials(c.authorName)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="text-xs font-semibold text-slate-800">{c.authorName}</span>
                    {admin && <span className="rounded bg-brand-50 px-1 text-[9px] font-semibold uppercase tracking-wide text-brand-800">ATI</span>}
                    <span className="text-[10px] text-slate-400">{fmtWIB(c.createdAt)}</span>
                  </div>
                  <p className={cn("mt-1 whitespace-pre-wrap rounded-lg px-3 py-2 text-sm", admin ? "bg-brand-50/60 text-slate-700" : "bg-slate-50 text-slate-700")}>
                    {c.text}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      <div className="mt-3 flex items-end gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
          }}
          rows={compact ? 1 : 2}
          placeholder={isAdmin ? "Write a reply…" : "Write a comment…"}
          className="textarea min-h-[38px] resize-none"
        />
        <button onClick={submit} disabled={!text.trim()} className="btn btn-primary h-[38px] shrink-0" title="Send (Ctrl+Enter)">
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function useCommentCount(entityType: EntityType, entityId: string) {
  const { db } = useStore();
  return db.comments.filter((c) => c.entityType === entityType && c.entityId === entityId).length;
}
