/**
 * Reference-counted body scroll lock.
 * Several overlays can be open at once (e.g. photo lightbox + delete confirm).
 * Saving/restoring `body.style.overflow` per overlay left the page stuck at
 * `overflow: hidden` when they closed in a different order — on phones that
 * froze scrolling so buttons further down could not be reached/tapped.
 */
let locks = 0;
let saved = "";

export function lockScroll() {
  if (typeof document === "undefined") return () => {};
  if (locks === 0) {
    saved = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  locks += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks = Math.max(0, locks - 1);
    if (locks === 0) document.body.style.overflow = saved === "hidden" ? "" : saved;
  };
}
