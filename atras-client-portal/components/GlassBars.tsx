"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Global "glass bars" click feedback.
 * On every press of an interactive element, thin translucent glass bars sweep across
 * the element's box (backdrop-blur + opacity, ~280ms). Rendered in a fixed overlay so it
 * never affects layout. Disabled entirely when the user prefers reduced motion.
 */
const SELECTOR = [
  "button:not(:disabled)",
  "a[href]",
  "[role=button]",
  "[role=tab]",
  "[role=switch]",
  ".card-hover",
  ".row-press",
  "[data-glass]",
].join(",");

interface Burst {
  id: number;
  top: number;
  left: number;
  width: number;
  height: number;
  radius: string;
  dark: boolean;
}

const BARS = 4;
const DURATION = 0.28;

function isDark(el: Element) {
  const [r = 255, g = 255, b = 255, a = 1] = (getComputedStyle(el).backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
  if (a < 0.3) return false;
  return 0.299 * r + 0.587 * g + 0.114 * b < 120;
}

export function GlassBars() {
  const reduce = useReducedMotion();
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (reduce) return;
    const burst = (el: Element) => {
      if (el.closest("[data-no-glass]")) return;
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8 || r.width > window.innerWidth * 1.2) return;
      const id = performance.now() + Math.random();
      setBursts((b) => [
        ...b.slice(-5),
        { id, top: r.top, left: r.left, width: r.width, height: r.height, radius: getComputedStyle(el).borderRadius || "8px", dark: isDark(el) },
      ]);
      window.setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), DURATION * 1000 + 120);
    };

    // Mouse/pen: instant feedback on press.
    // Touch: wait for a real tap (finger lifted without scrolling) so a swipe that
    // starts on a card doesn't flash, and nothing runs during the scroll gesture.
    let touchStart: { x: number; y: number; el: Element } | null = null;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const el = (e.target as Element | null)?.closest?.(SELECTOR);
      if (!el) return;
      if (e.pointerType === "touch") touchStart = { x: e.clientX, y: e.clientY, el };
      else burst(el);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "touch" || !touchStart) return;
      const moved = Math.hypot(e.clientX - touchStart.x, e.clientY - touchStart.y) > 10;
      const el = touchStart.el;
      touchStart = null;
      if (!moved && el.isConnected) burst(el);
    };
    const onCancel = () => (touchStart = null);
    const opts = { capture: true, passive: true } as const;
    window.addEventListener("pointerdown", onDown, opts);
    window.addEventListener("pointerup", onUp, opts);
    window.addEventListener("pointercancel", onCancel, opts);
    return () => {
      window.removeEventListener("pointerdown", onDown, opts);
      window.removeEventListener("pointerup", onUp, opts);
      window.removeEventListener("pointercancel", onCancel, opts);
    };
  }, [reduce]);

  /* iOS Safari only applies :active (our scale-[0.98] press feedback) when a
     touchstart listener exists — without it buttons feel unresponsive to touch. */
  useEffect(() => {
    const noop = () => {};
    document.addEventListener("touchstart", noop, { passive: true });
    return () => document.removeEventListener("touchstart", noop);
  }, []);

  /* V2 cursor glow on .glass surfaces */
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const el = (e.target as Element | null)?.closest?.(".glass") as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, [reduce]);

  if (!mounted || reduce) return null;

  return createPortal(
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[200]">
      <AnimatePresence>
        {bursts.map((b) => (
          <motion.div
            key={b.id}
            className="absolute overflow-hidden"
            style={{ top: b.top, left: b.left, width: b.width, height: b.height, borderRadius: b.radius }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: DURATION + 0.04, times: [0, 0.35, 1], ease: "easeOut" }}
          >
            {/* soft glass sheen over the whole element */}
            <div
              className="absolute inset-0 [@media(hover:hover)]:backdrop-blur-[1.5px]"
              style={{ background: b.dark ? "rgba(255,255,255,0.08)" : "rgba(37,99,235,0.06)" }}
            />
            {/* thin glass bars sweeping left → right */}
            {Array.from({ length: BARS }).map((_, i) => {
              const w = Math.max(6, Math.min(18, b.width * 0.06));
              return (
                <motion.span
                  key={i}
                  className="absolute top-[-20%] h-[140%] [@media(hover:hover)]:backdrop-blur-[3px]"
                  style={{
                    width: w,
                    left: 0,
                    skewX: -18,
                    background: b.dark
                      ? "linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.38), rgba(255,255,255,0.05))"
                      : "linear-gradient(180deg, rgba(125,211,252,0.10), rgba(37,99,235,0.26), rgba(125,211,252,0.10))",
                    boxShadow: b.dark ? "inset 0 0 0 1px rgba(255,255,255,0.25)" : "inset 0 0 0 1px rgba(255,255,255,0.7)",
                  }}
                  initial={{ x: -w * 2, scaleX: 0.6, opacity: 0 }}
                  animate={{ x: b.width + w * 2, scaleX: 1.15, opacity: [0, 1, 1, 0] }}
                  transition={{ duration: DURATION, delay: i * 0.035, ease: [0.22, 1, 0.36, 1] }}
                />
              );
            })}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>,
    document.body
  );
}
