import clsx, { type ClassValue } from "clsx";

export const cn = (...v: ClassValue[]) => clsx(v);

export const uid = (prefix = "id") =>
  `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;

export const nowISO = () => new Date().toISOString();

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Returns date parts in Asia/Jakarta (WIB, UTC+7) regardless of viewer timezone. */
function wibParts(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  const w = new Date(d.getTime() + 7 * 3600 * 1000);
  return {
    dd: String(w.getUTCDate()).padStart(2, "0"),
    mmm: MONTHS[w.getUTCMonth()],
    yyyy: w.getUTCFullYear(),
    hh: String(w.getUTCHours()).padStart(2, "0"),
    mi: String(w.getUTCMinutes()).padStart(2, "0"),
  };
}

/** `DD MMM YYYY, HH:mm WIB` */
export function fmtWIB(iso?: string) {
  if (!iso) return "—";
  const p = wibParts(iso);
  if (!p) return "—";
  return `${p.dd} ${p.mmm} ${p.yyyy}, ${p.hh}:${p.mi} WIB`;
}

/** `DD MMM YYYY` for plain dates (YYYY-MM-DD) */
export function fmtDate(date?: string) {
  if (!date) return "—";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
  if (!m) return date;
  return `${m[3]} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
}

export function relTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.round(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d}d ago`;
  return fmtWIB(iso);
}

export const idr = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n || 0);

export function fmtBytes(n: number) {
  if (!n) return "0 B";
  const u = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(n) / Math.log(1024)), u.length - 1);
  return `${(n / Math.pow(1024, i)).toFixed(i ? 1 : 0)} ${u[i]}`;
}

export function initials(name: string) {
  return name
    .replace(/^PT\.?\s*/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? "")
    .join("");
}

export const readAsDataURL = (file: File) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = rej;
    r.readAsDataURL(file);
  });

/** Downscale images so the demo store (localStorage) stays small. */
export async function compressImage(file: File, max = 1400, quality = 0.78): Promise<string> {
  const src = await readAsDataURL(file);
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      const ctx = c.getContext("2d");
      if (!ctx) return res(src);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      res(c.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => res(src);
    img.src = src;
  });
}

/** Files ≤ 1.5 MB are embedded for preview in the demo; larger files keep metadata only. */
export async function toFileRef(file: File, limit = 1.5 * 1024 * 1024) {
  const ref = { name: file.name, size: file.size, type: file.type || "application/octet-stream" } as {
    name: string;
    size: number;
    type: string;
    url?: string;
  };
  if (file.size <= limit) ref.url = await readAsDataURL(file);
  return ref;
}

export function downloadFile(ref: { name: string; url?: string }) {
  if (!ref.url) return false;
  const a = document.createElement("a");
  a.href = ref.url;
  a.download = ref.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  return true;
}

export const todayISODate = () => {
  const w = new Date(Date.now() + 7 * 3600 * 1000);
  return w.toISOString().slice(0, 10);
};
