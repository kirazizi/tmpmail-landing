"use client";

import { useMemo } from "react";

type Particle = {
  left: number;
  top: number;
  dx: number;
  dy: number;
  duration: number;
  delay: number;
};

const PARTICLE_COUNT = 8;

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

function makeParticles(count: number): Particle[] {
  const rand = mulberry32(13);
  return Array.from({ length: count }, () => {
    const angle = rand() * Math.PI * 2;
    const distance = 60 + rand() * 100;
    return {
      left: r2(rand() * 100),
      top: r2(rand() * 100),
      dx: r2(Math.cos(angle) * distance),
      dy: r2(Math.sin(angle) * distance),
      duration: r2(16 + rand() * 14),
      delay: r2(rand() * 12),
    };
  });
}

/** A handful of tiny, extremely subtle drifting motes. */
export default function FloatingParticles() {
  const particles = useMemo(() => makeParticles(PARTICLE_COUNT), []);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map((p, i) => (
        <span
          key={i}
          className="animate-nf-particle-drift absolute h-[3px] w-[3px] rounded-full bg-white/70"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            ["--dx" as string]: `${p.dx}px`,
            ["--dy" as string]: `${p.dy}px`,
          }}
        />
      ))}
    </div>
  );
}
