"use client";

import { UploadCloud } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

export function Dropzone({
  accept,
  multiple = true,
  onFiles,
  label = "Drag & drop files here, or click to browse",
  hint,
  compact,
}: {
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  label?: string;
  hint?: string;
  compact?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const exts = accept.split(",").map((s) => s.trim().toLowerCase());
  const filter = (list: FileList | null) =>
    Array.from(list ?? []).filter((f) => exts.some((e) => f.name.toLowerCase().endsWith(e)));

  return (
    <div
      onClick={() => ref.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = filter(e.dataTransfer.files);
        if (f.length) onFiles(multiple ? f : [f[0]]);
      }}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed text-center transition-all duration-150 active:scale-[0.99]",
        compact ? "px-4 py-5" : "px-6 py-9",
        over ? "border-brand-400 bg-brand-50/70" : "border-slate-200 bg-slate-50/50 hover:border-brand-300 hover:bg-brand-50/30"
      )}
    >
      <UploadCloud className={cn("mb-2 text-brand-700 transition-transform", compact ? "h-5 w-5" : "h-7 w-7", over && "scale-110")} />
      <p className="text-sm font-medium text-slate-700">{label}</p>
      <p className="mt-0.5 text-xs text-slate-400">{hint ?? `Accepted: ${accept}`}</p>
      <input
        ref={ref}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          const f = filter(e.target.files);
          if (f.length) onFiles(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}
