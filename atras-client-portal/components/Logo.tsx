import Image from "next/image";
import { cn } from "@/lib/utils";

/** Shared Atras brand assets (transparent PNGs in /public/brand). */
type Tone = "color" | "white";

export function LogoMark({ className, tone = "color" }: { className?: string; tone?: Tone }) {
  return (
    <Image
      src={tone === "white" ? "/brand/logo-mark-white.png" : "/brand/logo-mark.png"}
      alt="Atras"
      width={186}
      height={256}
      priority
      className={cn("h-7 w-auto select-none", className)}
      draggable={false}
    />
  );
}

/** Icon + "atras" without tagline — for compact header. */
export function Wordmark({ className, tone = "color" }: { className?: string; tone?: Tone }) {
  return (
    <Image
      src={tone === "white" ? "/brand/wordmark-white.png" : "/brand/wordmark.png"}
      alt="Atras"
      width={720}
      height={214}
      priority
      className={cn("h-7 w-auto select-none", className)}
      draggable={false}
    />
  );
}

/** Full lockup with "PT. ATRAS TEKNOLOGI INOVATIF" tagline. */
export function BrandLogo({ className, tone = "color" }: { className?: string; tone?: Tone }) {
  return (
    <Image
      src={tone === "white" ? "/brand/logo-atras-white.png" : "/brand/logo-atras.png"}
      alt="PT. Atras Teknologi Inovatif"
      width={1200}
      height={466}
      priority
      className={cn("h-auto w-48 select-none", className)}
      draggable={false}
    />
  );
}
