const HEADER_OFFSET = 80;

/** Animate scroll to an in-page anchor over a fixed duration, regardless of distance. */
export function smoothScrollToHash(hash: string, duration = 700) {
  if (typeof window === "undefined") return;
  const id = hash.replace("#", "");
  const el = id === "top" ? null : document.getElementById(id);
  const targetY = el ? el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET : 0;
  const startY = window.scrollY;
  const diff = targetY - startY;
  if (Math.abs(diff) < 2) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo(0, targetY);
    return;
  }

  let startTime: number | null = null;
  const step = (ts: number) => {
    if (startTime === null) startTime = ts;
    const t = Math.min(1, (ts - startTime) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    window.scrollTo(0, startY + diff * eased);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
