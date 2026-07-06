"use client";

import { useMemo } from "react";

type Star = {
  left: number;
  top: number;
  size: number;
  peak: number;
  duration: number;
  delay: number;
};

const STAR_COUNT = 150;

// Seeded PRNG — the layout must be identical on server and client,
// or hydration fails on the mismatched inline styles.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Round to 2 decimals: long floats get re-serialized with different
// precision on server vs client, which trips hydration.
const r2 = (v: number) => Math.round(v * 100) / 100;

function makeStars(count: number): Star[] {
  const rand = mulberry32(7);
  return Array.from({ length: count }, () => ({
    left: r2(rand() * 100),
    top: r2(rand() * 100),
    size: r2(1 + rand() * 2),
    peak: r2(0.4 + rand() * 0.6),
    duration: r2(2.5 + rand() * 3.5),
    delay: r2(rand() * 5),
  }));
}

/** Twinkling starfield — generated once, animated with opacity + scale only. */
export default function Stars() {
  const stars = useMemo(() => makeStars(STAR_COUNT), []);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {stars.map((s, i) => (
        <span
          key={i}
          className="animate-nf-twinkle absolute rounded-full bg-white"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
            ["--peak" as string]: s.peak,
          }}
        />
      ))}
    </div>
  );
}
