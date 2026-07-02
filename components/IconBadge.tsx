"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type IconBadgeProps = {
  children: ReactNode;
  /** ms to wait before the pill starts opening. */
  delay?: number;
  size?: "sm" | "lg";
  /** Controlled mode: drive open/closed externally (e.g. from scroll progress). */
  open?: boolean;
};

const SIZES = {
  sm: { base: "h-12 md:h-16 rounded-2xl", openWidth: "w-12 md:w-16 mx-2 md:mx-3" },
  lg: { base: "h-20 md:h-28 rounded-[1.75rem]", openWidth: "w-20 md:w-28" },
};

/**
 * A pill that expands open from zero width — pushing the surrounding words
 * apart — then reveals its icon a beat later, and reverses when closed.
 * Pass `open` to control it from outside; otherwise it opens/closes as it
 * enters/leaves the viewport.
 */
export default function IconBadge({
  children,
  delay = 0,
  size = "sm",
  open,
}: IconBadgeProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [inView, setInView] = useState(false);
  const controlled = open !== undefined;

  useEffect(() => {
    if (controlled) return;
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [controlled]);

  const isOpen = controlled ? open : inView;
  const s = SIZES[size];

  return (
    <span
      ref={ref}
      style={{ transitionDelay: isOpen ? `${delay}ms` : "120ms" }}
      className={`relative inline-flex shrink-0 items-center justify-center overflow-visible border bg-white/5 transition-all duration-500 ease-out ${s.base} ${
        isOpen
          ? `${s.openWidth} border-violet-400/40 opacity-100 shadow-[0_0_30px_-6px_rgba(167,139,250,0.65)]`
          : "w-0 border-transparent opacity-0 shadow-none"
      }`}
    >
      <span className="absolute inset-0 rounded-[inherit] bg-violet-500/10 blur-md" />
      <span
        style={{ transitionDelay: isOpen ? `${delay + 320}ms` : "0ms" }}
        className={`relative inline-flex text-violet-200 transition-all duration-400 ease-out ${
          isOpen ? "scale-100 rotate-0 opacity-100" : "scale-50 -rotate-45 opacity-0"
        }`}
      >
        {children}
      </span>
    </span>
  );
}
