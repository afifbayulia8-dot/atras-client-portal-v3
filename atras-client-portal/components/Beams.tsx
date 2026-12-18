/**
 * V2-style dark backdrop: black → deep navy gradient, masked tech grid,
 * drifting blue glows and slow moving light beams. Pure CSS (no JS timers);
 * beams are hidden under prefers-reduced-motion.
 */
const BEAMS = [
  { w: 120, r: 18, d: 9, delay: 0, o: 0.55 },
  { w: 60, r: 22, d: 12, delay: -3, o: 0.4 },
  { w: 180, r: 14, d: 15, delay: -7, o: 0.3 },
  { w: 40, r: 26, d: 8, delay: -5, o: 0.6 },
  { w: 90, r: 20, d: 11, delay: -9, o: 0.35 },
];

export function Beams({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-br from-night via-[#071544] to-[#0a1f5c] ${className}`}>
      <div className="absolute -left-40 -top-40 h-[560px] w-[560px] animate-drift rounded-full bg-brand-600/30 blur-[120px]" />
      <div className="absolute -right-32 top-1/3 h-[480px] w-[480px] animate-drift rounded-full bg-accent-400/15 blur-[120px] [animation-delay:-6s] [animation-duration:22s]" />
      <div className="absolute -bottom-48 left-1/3 h-[520px] w-[520px] animate-drift rounded-full bg-black/60 blur-[120px] [animation-delay:-12s] [animation-duration:26s]" />
      <div className="tech-grid absolute inset-0" />
      {BEAMS.map((b, i) => (
        <span
          key={i}
          className="beam"
          style={{ width: b.w, ["--r" as string]: `${b.r}deg`, ["--d" as string]: `${b.d}s`, ["--delay" as string]: `${b.delay}s`, ["--o" as string]: b.o }}
        />
      ))}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night/80 to-transparent" />
    </div>
  );
}

/** V2 equalizer bars (music-client nod) used on hero banners. */
export function Equalizer({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute bottom-0 right-4 flex h-44 items-end gap-2 opacity-60 sm:right-8 ${className}`}>
      {Array.from({ length: 20 }).map((_, i) => (
        <span
          key={i}
          className="w-2 origin-bottom animate-eq rounded-t-full bg-gradient-to-t from-sky-300/5 to-sky-200/80"
          style={{ height: `${35 + ((i * 37) % 60)}%`, animationDelay: `${i * -0.17}s`, animationDuration: `${1.3 + ((i * 13) % 9) / 10}s` }}
        />
      ))}
    </div>
  );
}

/** Bright V2 app backdrop: soft drifting blobs + masked grid on #f2f6ff. */
export function AppBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-b from-white via-[#f2f6ff] to-[#e7efff]">
      <div className="absolute -left-32 -top-32 h-[520px] w-[520px] animate-drift rounded-full bg-sky-300/40 blur-[110px]" />
      <div className="absolute -right-24 top-1/4 h-[460px] w-[460px] animate-drift rounded-full bg-blue-400/25 blur-[110px] [animation-delay:-6s] [animation-duration:22s]" />
      <div className="absolute -bottom-40 left-1/3 h-[500px] w-[500px] animate-drift rounded-full bg-indigo-300/30 blur-[120px] [animation-delay:-12s] [animation-duration:26s]" />
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage: "linear-gradient(rgba(37,99,235,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(37,99,235,.06) 1px,transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "radial-gradient(ellipse at 50% 15%,#000 15%,transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 15%,#000 15%,transparent 70%)",
        }}
      />
    </div>
  );
}
