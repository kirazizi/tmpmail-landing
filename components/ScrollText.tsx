"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Avoids the SSR warning from useLayoutEffect while still measuring
// before paint on the client, so the text doesn't flash fully-lit first.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

type ScrollTextProps = {
  text: string;
  className?: string;
  /**
   * Controlled mode: 0..1 fraction of words lit, driven externally
   * (e.g. from a pinned scene's scroll progress). When omitted, the
   * component measures its own viewport position instead.
   */
  progress?: number;
};

/** Paragraph whose words brighten from dim grey to white as you scroll. */
export default function ScrollText({ text, className = "", progress }: ScrollTextProps) {
  const words = text.split(" ");
  const ref = useRef<HTMLParagraphElement | null>(null);
  // Defaults to fully lit so content is readable without JS / for reduced motion.
  const [measured, setMeasured] = useState(words.length);
  const controlled = progress !== undefined;

  useIsomorphicLayoutEffect(() => {
    if (controlled) return;
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.85;
      const end = vh * 0.35;
      const p = Math.min(
        1,
        Math.max(0, (start - rect.top) / (start - end + rect.height * 0.6))
      );
      setMeasured(Math.round(p * words.length));
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, controlled]);

  const litCount = controlled
    ? Math.round(Math.min(1, Math.max(0, progress)) * words.length)
    : measured;

  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => (
        <span
          key={i}
          className={`transition-colors duration-300 ${
            i < litCount ? "text-white" : "text-zinc-600"
          }`}
        >
          {word}{" "}
        </span>
      ))}
    </p>
  );
}
