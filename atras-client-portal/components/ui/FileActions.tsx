"use client";

import { Download, Eye, FileText } from "lucide-react";
import { useState } from "react";
import type { FileRef } from "@/lib/types";
import { downloadFile, fmtBytes } from "@/lib/utils";
import { Modal } from "./Modal";
import { useToast } from "./Toast";

export function PdfPreviewModal({ file, open, onClose, title }: { file?: FileRef; open: boolean; onClose: () => void; title?: string }) {
  const toast = useToast();
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={title ?? file?.name}
      subtitle={file ? `${file.name} · ${fmtBytes(file.size)}` : undefined}
      footer={
        file && (
          <button
            className="btn btn-primary"
            onClick={() => {
              if (!downloadFile(file)) toast("This file was stored as metadata only (demo mode).", "info");
            }}
          >
            <Download className="h-4 w-4" /> Download
          </button>
        )
      }
    >
      {file?.url && (file.type.includes("pdf") || file.type.startsWith("image/")) ? (
        file.type.startsWith("image/") ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={file.url} alt={file.name} className="mx-auto max-h-[72vh] rounded-lg" />
        ) : (
          <iframe src={file.url} title={file.name} className="h-[72vh] w-full rounded-lg border border-slate-200 bg-slate-50" />
        )
      ) : (
        <div className="flex h-56 flex-col items-center justify-center gap-2 text-sm text-slate-500">
          <FileText className="h-8 w-8 text-slate-300" />
          Inline preview isn&apos;t available for this file.
        </div>
      )}
    </Modal>
  );
}

export function FileActions({ file, title, size = "sm" }: { file?: FileRef; title?: string; size?: "sm" | "xs" }) {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  if (!file) return <span className="text-xs text-slate-400">No file</span>;
  const cls = size === "xs" ? "btn btn-ghost btn-sm h-7 px-2" : "btn btn-secondary btn-sm";
  return (
    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
      <button className={cls} onClick={() => setOpen(true)} title="Preview">
        <Eye className="h-3.5 w-3.5" /> {size === "sm" && "Preview"}
      </button>
      <button
        className={cls}
        title="Download"
        onClick={() => {
          if (!downloadFile(file)) toast("This file was stored as metadata only (demo mode).", "info");
        }}
      >
        <Download className="h-3.5 w-3.5" /> {size === "sm" && "Download"}
      </button>
      <PdfPreviewModal file={file} open={open} onClose={() => setOpen(false)} title={title} />
    </div>
  );
}
