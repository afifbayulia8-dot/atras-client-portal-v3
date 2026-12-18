"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect } from "react";
import { Beams } from "./Beams";
import { BrandLogo } from "./Logo";

export const INTRO_MS = 1500;

/** 1.5-second brand intro: glass bars sweep, logo resolves from blur, progress line. */
export function IntroSplash({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion();

  useEffect(() => {
    const t = setTimeout(onDone, INTRO_MS);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      key="intro"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-night"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02, filter: "blur(6px)" }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      <Beams />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600/25 blur-[110px]" />

      {/* Glass bars sweep */}
      {!reduce &&
        Array.from({ length: 6 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute top-[-10%] h-[120%] border-x border-white/15 bg-gradient-to-b from-white/[0.02] via-white/[0.12] to-white/[0.02] backdrop-blur-[6px]"
            style={{ width: `${5 + (i % 3) * 2.5}vw`, skewX: -14, left: 0 }}
            initial={{ x: "-20vw", opacity: 0 }}
            animate={{ x: "120vw", opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.75, delay: 0.05 + i * 0.06, ease: [0.65, 0, 0.35, 1] }}
          />
        ))}

      <motion.div
        className="relative flex flex-col items-center px-6"
        initial={reduce ? false : { opacity: 0, scale: 0.94, filter: "blur(14px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.45, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <BrandLogo tone="white" className="w-[min(420px,78vw)]" />
        <motion.div
          className="mt-8 flex items-center gap-3"
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.62 }}
        >
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-sky-300" />
          <motion.span
            className="text-sm font-semibold uppercase text-white/90"
            initial={reduce ? false : { letterSpacing: "0.6em", opacity: 0 }}
            animate={{ letterSpacing: "0.32em", opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            PT Atras Client Portal
          </motion.span>
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-sky-300" />
        </motion.div>
      </motion.div>

      {/* Progress line */}
      <div className="absolute bottom-10 left-1/2 h-[2px] w-40 -translate-x-1/2 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full bg-gradient-to-r from-sky-300 to-white"
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: INTRO_MS / 1000, ease: "linear" }}
        />
      </div>

      <button
        onClick={onDone}
        className="absolute bottom-7 right-6 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/70 backdrop-blur transition hover:bg-white/10 hover:text-white active:scale-[0.98]"
      >
        Skip
      </button>
    </motion.div>
  );
}
