"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Camera, ChevronLeft, ChevronRight, Clock, Download, MessageSquare, Pencil, Trash2, Upload, User, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CommentThread } from "@/components/CommentThread";
import { Badge } from "@/components/ui/Badge";
import { Dropzone } from "@/components/ui/Dropzone";
import { Empty } from "@/components/ui/Empty";
import { Field, Select } from "@/components/ui/Field";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { ChipTabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { useStore } from "@/lib/store";
import type { Photo, PhotoCategory } from "@/lib/types";
import { cn, compressImage, downloadFile, fmtWIB, nowISO, uid } from "@/lib/utils";
import { hlClass, mkLog, type TabProps } from "./shared";

const CATS: PhotoCategory[] = ["Before", "Progress", "Rack / Cabling", "Finished", "Issue / Finding"];
const CAT_TONE: Record<PhotoCategory, "slate" | "blue" | "violet" | "green" | "red"> = {
  Before: "slate",
  Progress: "blue",
  "Rack / Cabling": "violet",
  Finished: "green",
  "Issue / Finding": "red",
};

interface Pending {
  key: string;
  src: string;
  title: string;
  description: string;
  category: PhotoCategory;
  takenAt: string;
}

function UploadModal({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (p: Pending[]) => void }) {
  const [items, setItems] = useState<Pending[]>([]);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  useEffect(() => {
    if (open) setItems([]);
  }, [open]);

  const add = async (files: File[]) => {
    setBusy(true);
    const out: Pending[] = [];
    for (const f of files) {
      const src = await compressImage(f);
      const local = new Date(f.lastModified || Date.now());
      out.push({ key: uid("up"), src, title: f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "), description: "", category: "Progress", takenAt: local.toISOString() });
    }
    setItems((s) => [...s, ...out]);
    setBusy(false);
  };
  const set = (k: string, patch: Partial<Pending>) => setItems((s) => s.map((x) => (x.key === k ? { ...x, ...patch } : x)));

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title="Upload Photo Documentation"
      subtitle="Each photo gets its own title, description and category."
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            disabled={!items.length || busy}
            onClick={() => {
              if (items.some((i) => !i.title.trim())) return toast("Every photo needs a title.", "error");
              onSave(items);
              onClose();
            }}
          >
            <Upload className="h-4 w-4" /> Save {items.length || ""} photo{items.length === 1 ? "" : "s"}
          </button>
        </>
      }
    >
      <Dropzone accept=".jpg,.jpeg,.png,.webp" onFiles={add} label="Drag & drop site photos, or click to browse" compact={items.length > 0} />
      {busy && <p className="mt-2 text-xs text-slate-500">Processing images…</p>}
      <div className="mt-4 space-y-3">
        <AnimatePresence initial={false}>
          {items.map((it) => (
            <motion.div
              key={it.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -12 }}
              className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3 sm:flex-row"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={it.src} alt="" className="h-28 w-full rounded-lg object-cover sm:w-40" />
              <div className="grid flex-1 gap-2 sm:grid-cols-2">
                <input className="input" placeholder="Title" value={it.title} onChange={(e) => set(it.key, { title: e.target.value })} />
                <Select value={it.category} onChange={(v) => set(it.key, { category: v })} options={CATS} />
                <textarea className="textarea sm:col-span-2" rows={2} placeholder="Description — what does this photo show?" value={it.description} onChange={(e) => set(it.key, { description: e.target.value })} />
              </div>
              <button className="btn btn-ghost btn-sm self-start" onClick={() => setItems((s) => s.filter((x) => x.key !== it.key))} title="Remove">
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Modal>
  );
}

function EditPhotoModal({ photo, onClose, onSave }: { photo: Photo | null; onClose: () => void; onSave: (p: Pick<Photo, "title" | "description" | "category">) => void }) {
  const [title, setTitle] = useState(photo?.title ?? "");
  const [description, setDescription] = useState(photo?.description ?? "");
  const [category, setCategory] = useState<PhotoCategory>(photo?.category ?? "Progress");
  return (
    <Modal
      open={!!photo}
      onClose={onClose}
      title="Edit Photo"
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => { onSave({ title, description, category }); onClose(); }}>Save</button>
        </>
      }
    >
      <div className="grid gap-3">
        <Field label="Title"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label="Category"><Select value={category} onChange={setCategory} options={CATS} /></Field>
        <Field label="Description"><textarea className="textarea" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
      </div>
    </Modal>
  );
}

export function PhotosTab({ project, highlight }: TabProps) {
  const { db, user, isAdmin, create, update, remove } = useStore();
  const toast = useToast();
  const all = useMemo(
    () => db.photos.filter((p) => p.projectId === project.id).sort((a, b) => b.takenAt.localeCompare(a.takenAt)),
    [db.photos, project.id]
  );
  const [filter, setFilter] = useState<"All" | PhotoCategory>("All");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Photo | null>(null);
  const [toDelete, setToDelete] = useState<Photo | null>(null);
  const list = all.filter((p) => filter === "All" || p.category === filter);
  const canUpload = isAdmin || !!project.clientPhotoUpload;

  const openedFor = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (highlight && openedFor.current !== highlight && all.some((p) => p.id === highlight)) {
      openedFor.current = highlight;
      setLightboxId(highlight);
    }
  }, [highlight, all]);

  const idx = list.findIndex((p) => p.id === lightboxId);
  const current = idx >= 0 ? list[idx] : all.find((p) => p.id === lightboxId);
  const go = (d: number) => {
    if (idx < 0 || !list.length) return;
    setLightboxId(list[(idx + d + list.length) % list.length].id);
  };

  useEffect(() => {
    if (!lightboxId) return;
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "TEXTAREA") return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const saveUploads = (items: Pending[]) => {
    const created: Photo[] = items.map((i) => ({
      id: uid("pho"),
      projectId: project.id,
      title: i.title.trim(),
      description: i.description.trim(),
      category: i.category,
      src: i.src,
      takenAt: i.takenAt,
      uploadedAt: nowISO(),
      uploaderName: user?.name ?? "",
    }));
    created.forEach((p, n) =>
      create(
        "photos",
        p,
        n === created.length - 1
          ? mkLog(project, "photos", {
              category: "Photos",
              entityType: "photo",
              entityId: p.id,
              actionLabel: "Photos uploaded",
              description: `Uploaded ${created.length} documentation photo(s) — ${created.map((c) => c.title).slice(0, 3).join(", ")}${created.length > 3 ? "…" : ""}`,
            })
          : undefined
      )
    );
    toast(`Uploaded ${created.length} photo(s).`);
  };

  const toggleClientUpload = () => {
    const v = !project.clientPhotoUpload;
    update("projects", project.id, { clientPhotoUpload: v }, mkLog(project, "photos", {
      category: "Photos",
      entityType: "project",
      entityId: project.id,
      actionLabel: "Photo upload permission changed",
      description: `Client photo uploads ${v ? "enabled" : "disabled"} for ${project.name}`,
    }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ChipTabs
          layoutId="photo-filter"
          value={filter}
          onChange={setFilter}
          tabs={(["All", ...CATS] as const).map((c) => ({ id: c, label: c, count: c === "All" ? all.length : all.filter((p) => p.category === c).length || undefined }))}
        />
        <div className="flex items-center gap-3">
          {isAdmin && (
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
              <button
                role="switch"
                aria-checked={!!project.clientPhotoUpload}
                onClick={toggleClientUpload}
                className={cn("relative h-5 w-9 rounded-full transition", project.clientPhotoUpload ? "bg-brand-700" : "bg-slate-300")}
              >
                <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 34 }} className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow", project.clientPhotoUpload ? "right-0.5" : "left-0.5")} />
              </button>
              Allow client uploads
            </label>
          )}
          {canUpload && (
            <button className="btn btn-primary" onClick={() => setUploadOpen(true)}>
              <Upload className="h-4 w-4" /> Upload Photos
            </button>
          )}
        </div>
      </div>

      {list.length === 0 ? (
        <Empty icon={Camera} title="No photos yet" hint="Site documentation organised by Before, Progress, Rack / Cabling, Finished and Issue / Finding." />
      ) : (
        <motion.div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence initial={false}>
            {list.map((p) => {
              const cc = db.comments.filter((c) => c.entityType === "photo" && c.entityId === p.id).length;
              return (
                <motion.button
                  key={p.id}
                  id={`hl-${p.id}`}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setLightboxId(p.id)}
                  className={cn("card card-hover group overflow-hidden text-left", hlClass(highlight, p.id))}
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.src} alt={p.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" loading="lazy" />
                    <Badge tone={CAT_TONE[p.category]} className="absolute left-2 top-2 bg-white/95">{p.category}</Badge>
                  </div>
                  <div className="p-3">
                    <h4 className="truncate text-sm font-semibold text-slate-800">{p.title}</h4>
                    <p className="mt-0.5 line-clamp-2 min-h-[32px] text-xs text-slate-500">{p.description || "—"}</p>
                    <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                      <span>{fmtWIB(p.takenAt)}</span>
                      <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" /> {cc}</span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} onSave={saveUploads} />

      <Modal open={!!current} onClose={() => setLightboxId(null)} size="full" bare>
        {current && (
          <div className="grid overflow-hidden rounded-2xl bg-white shadow-pop lg:grid-cols-[1fr_380px] short:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <div className="relative flex min-h-[320px] items-center justify-center bg-slate-950 short:min-h-0">
              {/* Always-reachable close button on phones/tablets (details panel may be below the fold) */}
              <button
                onClick={() => setLightboxId(null)}
                className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-slate-700 shadow transition active:scale-90 lg:hidden short:hidden"
                aria-label="Close photo"
              >
                <X className="h-5 w-5" />
              </button>
              <AnimatePresence mode="wait">
                <motion.img
                  key={current.id}
                  src={current.src}
                  alt={current.title}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="max-h-[80vh] w-full object-contain short:max-h-[calc(100svh-2rem)]"
                />
              </AnimatePresence>
              {list.length > 1 && (
                <>
                  <button onClick={() => go(-1)} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-700 shadow transition hover:bg-white active:scale-90" aria-label="Previous">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button onClick={() => go(1)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-700 shadow transition hover:bg-white active:scale-90" aria-label="Next">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-2.5 py-0.5 text-[11px] text-white">{idx + 1} / {list.length}</span>
                </>
              )}
            </div>
            <div className="flex max-h-[80vh] flex-col overflow-y-auto overscroll-contain short:max-h-[calc(100svh-2rem)]">
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 p-4">
                <div className="min-w-0">
                  <Badge tone={CAT_TONE[current.category]}>{current.category}</Badge>
                  <h3 className="mt-1.5 text-base font-semibold text-slate-900">{current.title}</h3>
                </div>
                <button onClick={() => setLightboxId(null)} className="btn btn-ghost btn-sm -mr-2" aria-label="Close"><X className="h-4 w-4" /></button>
              </div>
              <div className="space-y-3 p-4">
                <p className="whitespace-pre-wrap text-sm text-slate-600">{current.description || "No description."}</p>
                <div className="grid gap-1.5 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                  <span className="flex items-center gap-1.5"><Camera className="h-3.5 w-3.5 text-slate-400" /> Taken {fmtWIB(current.takenAt)}</span>
                  <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-slate-400" /> Uploaded {fmtWIB(current.uploadedAt)}</span>
                  <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-slate-400" /> {current.uploaderName}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button className="btn btn-secondary btn-sm" onClick={() => downloadFile({ name: `${current.title}.${current.src.startsWith("data:image/jpeg") ? "jpg" : current.src.split(".").pop()}`, url: current.src })}>
                    <Download className="h-3.5 w-3.5" /> Download
                  </button>
                  {isAdmin && (
                    <>
                      <button className="btn btn-secondary btn-sm" onClick={() => setEditing(current)}><Pencil className="h-3.5 w-3.5" /> Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => setToDelete(current)}><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                    </>
                  )}
                </div>
                <div className="border-t border-slate-100 pt-3">
                  <CommentThread
                    compact
                    title="Photo Comments"
                    entityType="photo"
                    entityId={current.id}
                    clientId={project.clientId}
                    projectId={project.id}
                    contextLabel={`photo "${current.title}"`}
                    targetUrl={`/projects/${project.id}?tab=photos&highlight=${current.id}`}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <EditPhotoModal
        key={editing?.id ?? "none"}
        photo={editing}
        onClose={() => setEditing(null)}
        onSave={(patch) => {
          if (!editing) return;
          update("photos", editing.id, patch, mkLog(project, "photos", {
            category: "Photos",
            entityType: "photo",
            entityId: editing.id,
            actionLabel: "Photo updated",
            description: `Photo "${patch.title}" details updated`,
          }));
          toast("Photo updated.");
        }}
      />
      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete photo?"
        message={`"${toDelete?.title}" will be removed from the gallery.`}
        onConfirm={() => {
          if (!toDelete) return;
          setLightboxId(null);
          remove("photos", toDelete.id, mkLog(project, "photos", {
            category: "Photos",
            entityType: "photo",
            entityId: toDelete.id,
            actionLabel: "Photo deleted",
            description: `Photo "${toDelete.title}" deleted`,
          }));
          toast("Photo deleted.");
        }}
      />
    </div>
  );
}
