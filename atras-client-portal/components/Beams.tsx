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
      {/* Glows are radial gradients (not filter: blur) — far cheaper for iPhone GPUs */}
      <div className="absolute -left-56 -top-56 h-[760px] w-[760px] animate-drift rounded-full bg-[radial-gradient(circle,rgba(37,99,235,.32)_0%,transparent_62%)]" />
      <div className="absolute -right-48 top-1/4 h-[680px] w-[680px] animate-drift rounded-full bg-[radial-gradient(circle,rgba(56,189,248,.16)_0%,transparent_62%)] [animation-delay:-6s] [animation-duration:22s]" />
      <div className="absolute -bottom-64 left-1/4 h-[720px] w-[720px] animate-drift rounded-full bg-[radial-gradient(circle,rgba(0,0,0,.6)_0%,transparent_62%)] [animation-delay:-12s] [animation-duration:26s]" />
      <div className="tech-grid absolute inset-0" />
      {BEAMS.map((b, i) => (
        <span
          key={i}
          className={`beam ${i >= 3 ? "max-sm:hidden" : ""}`}
          style={{ width: b.w, ["--r" as string]: `${b.r}deg`, ["--d" as string]: `${b.d}s`, ["--delay" as string]: `${b.delay}s`, ["--o" as string]: b.o }}
        />
      ))}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night/80 to-transparent" />
    </div>
  );
}

/** Bright V2 app backdrop: soft drifting blobs + masked grid on #f2f6ff. */
export function AppBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-b from-white via-[#f2f6ff] to-[#e7efff]">
      <div className="absolute -left-48 -top-48 h-[720px] w-[720px] animate-drift rounded-full bg-[radial-gradient(circle,rgba(125,211,252,.42)_0%,transparent_62%)]" />
      <div className="absolute -right-40 top-1/4 h-[640px] w-[640px] animate-drift rounded-full bg-[radial-gradient(circle,rgba(96,165,250,.26)_0%,transparent_62%)] [animation-delay:-6s] [animation-duration:22s]" />
      <div className="absolute -bottom-56 left-1/4 h-[700px] w-[700px] animate-drift rounded-full bg-[radial-gradient(circle,rgba(165,180,252,.32)_0%,transparent_62%)] [animation-delay:-12s] [animation-duration:26s]" />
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
