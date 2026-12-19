import { Beams } from "./Beams";
import { BrandLogo } from "./Logo";

export const INTRO_MS = 1500;

/**
 * 1.5-second brand intro, driven by CSS keyframes (see globals.css `.intro-*`).
 * It is part of the server-rendered HTML, so it plays and then fades itself out
 * (opacity → 0, visibility → hidden) even before JavaScript has loaded — on a slow
 * iPhone connection the page is never stuck on a blank screen or an invisible
 * overlay that swallows taps. JS only adds the Skip button behaviour.
 */
export function IntroSplash({ onSkip }: { onSkip?: () => void }) {
  return (
    <div className="intro-overlay fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-night" aria-label="PT Atras Client Portal">
      <Beams />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(37,99,235,.35)_0%,transparent_65%)]" />

      {/* Glass bars sweep */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className="intro-bar-sweep absolute top-[-10%] h-[120%] border-x border-white/15 bg-gradient-to-b from-white/[0.02] via-white/[0.14] to-white/[0.02]"
            style={{ width: `${5 + (i % 3) * 2.5}vw`, animationDelay: `${0.05 + i * 0.06}s` }}
          />
        ))}
      </div>

      <div className="intro-logo relative flex flex-col items-center px-6">
        <BrandLogo tone="white" className="w-[min(420px,78vw)]" />
        <div className="intro-tag mt-8 flex items-center gap-3">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-sky-300" />
          <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-[0.22em] text-white/90 sm:text-sm sm:tracking-[0.32em]">PT Atras Client Portal</span>
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-sky-300" />
        </div>
      </div>

      {/* progress line */}
      <div className="absolute bottom-10 left-1/2 h-[2px] w-40 -translate-x-1/2 overflow-hidden rounded-full bg-white/10">
        <div className="intro-progress h-full bg-gradient-to-r from-sky-300 to-white" />
      </div>

      {onSkip && (
        <button
          type="button"
          onClick={onSkip}
          className="absolute bottom-7 right-6 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white/70 transition hover:bg-white/10 hover:text-white active:scale-[0.98]"
        >
          Skip
        </button>
      )}
    </div>
  );
}
