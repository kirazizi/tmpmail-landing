"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { BellRing, Flame, Mail, ShieldCheck, Sparkles, Timer } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.35'/%3E%3C/svg%3E\")";

/** Orbit rings with a glowing mail core and gently drifting chips. */
function PushVisual() {
  return (
    <div className="relative flex h-52 w-full max-w-[17.5rem] items-center justify-center">
      <div className="absolute h-24 w-52 -rotate-6 rounded-[100%] border border-white/10" />
      <div className="absolute h-32 w-60 -rotate-12 rounded-[100%] border border-white/10" />
      <div className="absolute h-40 w-64 -rotate-[18deg] rounded-[100%] border border-white/5" />
      <span className="animate-glow-pulse relative flex h-12 w-12 items-center justify-center rounded-full bg-violet-400 text-zinc-950">
        <Mail size="1.125rem" />
      </span>
      <span className="animate-float-a absolute right-2 top-8 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-zinc-900 shadow-lg">
        <BellRing size="0.6875rem" />
        +1 new
      </span>
      <span className="animate-float-b absolute left-2 top-2 flex h-9 w-9 items-center justify-center rounded-full border border-violet-400/30 bg-violet-500/20 text-violet-300">
        <Sparkles size="0.875rem" />
      </span>
      <span className="animate-float-c absolute bottom-0 rounded-xl border border-white/10 bg-[#141118] px-4 py-2 text-[11px] text-zinc-400">
        Copy. Paste. Verified.
      </span>
    </div>
  );
}

/** Breathing pill inside concentric outline rings, with a live countdown. */
function BurnVisual() {
  const [seconds, setSeconds] = useState(59 * 60 + 59);

  useEffect(() => {
    const id = setInterval(
      () => setSeconds((s) => (s > 0 ? s - 1 : 59 * 60 + 59)),
      1000
    );
    return () => clearInterval(id);
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="relative mb-7 mt-2">
      <div className="rounded-full border border-fuchsia-500/25 p-4 md:p-5">
        <div className="rounded-full border border-violet-500/40 p-4 md:p-5">
          <div className="animate-breathe flex items-center gap-3 rounded-full border border-white/10 bg-[#141118] px-8 py-4 text-sm font-medium text-white shadow-[0_0_50px_-10px_rgba(139,92,246,0.6)]">
            <Timer size="1rem" className="text-violet-300" />
            Burns in
            <span className="font-mono font-bold tabular-nums tracking-wide">
              {mm}:{ss}
            </span>
          </div>
        </div>
      </div>
      <span className="animate-float-a absolute -right-2 -top-2 flex h-12 w-12 items-center justify-center rounded-full bg-violet-300 text-zinc-900 shadow-[0_0_30px_rgba(196,181,253,0.55)]">
        <Flame size="1.125rem" />
      </span>
      <span className="animate-float-b absolute -bottom-5 left-1/2 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border border-white/10 bg-[#0b0812] text-violet-300">
        <ShieldCheck size="1rem" />
      </span>
    </div>
  );
}

/** Curve dropping to zero, drawing itself in a loop. */
function SpamVisual() {
  return (
    <div className="relative w-36 shrink-0">
      <svg viewBox="0 0 140 70" fill="none" className="w-full">
        <defs>
          <linearGradient id="spamfade" x1="0" y1="0" x2="140" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#a78bfa" />
            <stop offset="1" stopColor="#3f3f46" />
          </linearGradient>
        </defs>
        <path
          d="M4 10 C 40 16, 58 38, 88 52 S 126 64, 136 65"
          pathLength={220}
          className="animate-draw-line"
          stroke="url(#spamfade)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="4" cy="10" r="3" fill="#a78bfa" />
        <circle cx="136" cy="65" r="3" fill="#52525b" />
      </svg>
      <span className="animate-float-c absolute -top-3 right-0 rounded-full bg-violet-400 px-2.5 py-1 text-[10px] font-bold text-zinc-950">
        spam → 0
      </span>
    </div>
  );
}

/** Mini live-inbox stat card. */
function LiveVisual() {
  return (
    <div className="animate-glow-pulse relative w-36 shrink-0 rounded-2xl border border-white/10 bg-[#141118] p-4">
      <p className="text-3xl font-bold text-white">4</p>
      <p className="text-[10px] text-zinc-500">messages, streaming</p>
      <span className="mt-3 inline-block rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-zinc-400">
        2 unread
      </span>
      <span className="animate-float-a absolute -right-3 -top-3 rounded-lg bg-violet-400 px-2 py-1 text-[10px] font-bold text-zinc-950">
        LIVE
      </span>
    </div>
  );
}

/** Glass card zone: staggered entrance, parallax, hover lift, sheen sweep. */
function Zone({
  index,
  y,
  className = "",
  children,
}: {
  index: number;
  y: MotionValue<number>;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.div style={{ y }}>
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 0.7, delay: index * 0.15, ease: EASE }}
        whileHover={{ y: -8, scale: 1.02 }}
        className={`group relative h-full overflow-hidden rounded-3xl border border-white/[0.06] bg-white/[0.03] p-8 transition-[border-color,background-color,box-shadow,backdrop-filter] duration-300 hover:border-white/20 hover:bg-white/[0.04] hover:shadow-[0_20px_70px_-15px_rgba(139,92,246,0.45)] md:bg-white/[0.015] md:backdrop-blur-[2px] md:hover:backdrop-blur-md ${className}`}
      >
        {/* Gradient highlight sweeping through */}
        <span
          aria-hidden
          className="animate-sheen pointer-events-none absolute inset-y-0 left-1/4 w-1/2 bg-gradient-to-r from-transparent via-white/[0.045] to-transparent"
          style={{ animationDelay: `${index * 1.6}s` }}
        />
        {children}
      </motion.div>
    </motion.div>
  );
}

export default function FeatureGrid() {
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  // Exit: fade out while drifting up 60px as the next section arrives.
  const exitOpacity = useTransform(scrollYProgress, [0.72, 0.96], [1, 0]);
  const exitY = useTransform(scrollYProgress, [0.72, 0.96], [0, -60]);

  // Slight parallax — each zone scrolls at its own pace.
  const y0 = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const y1 = useTransform(scrollYProgress, [0, 1], [44, -44]);
  const y2 = useTransform(scrollYProgress, [0, 1], [14, -14]);
  const y3 = useTransform(scrollYProgress, [0, 1], [34, -34]);

  return (
    <section id="features" ref={ref} className="relative overflow-hidden bg-black py-28 md:py-36">
      {/* Ambient purple lighting, slowly swelling */}
      <div className="animate-ambient pointer-events-none absolute left-1/2 top-1/2 h-[31.25rem] w-[47.5rem] rounded-full bg-violet-600/10 blur-[8.75rem]" />
      {/* Gentle background noise */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-overlay"
        style={{ backgroundImage: NOISE }}
      />

      <motion.div style={{ opacity: exitOpacity, y: exitY }}>
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 0.8, ease: EASE }}
          className="relative z-[1] mx-auto max-w-6xl px-6"
        >
          <h2 className="max-w-2xl text-4xl font-medium tracking-tight text-white md:text-6xl">
            Built to be{" "}
            <span className="font-normal italic text-zinc-400 font-[family-name:var(--font-playfair)]">
              forgotten
            </span>
            .
          </h2>

          <div className="mt-16 grid gap-5 md:grid-cols-3">
            <Zone index={0} y={y0} className="flex flex-col items-center gap-12 text-center">
              <PushVisual />
              <div>
                <h3 className="text-2xl font-semibold leading-snug text-white">
                  Codes find you
                  <br />
                  instantly
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  Push notifications the moment
                  <br />a verification email lands
                </p>
              </div>
            </Zone>

            <Zone index={1} y={y1} className="flex flex-col items-center justify-between gap-14 text-center">
              <div>
                <h3 className="text-2xl font-semibold leading-snug text-white">
                  One-hour self-destruct
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  Address, messages, metadata —
                  <br />
                  the deadline does the cleanup
                </p>
              </div>
              <BurnVisual />
            </Zone>

            <div className="flex flex-col gap-5">
              <Zone index={2} y={y2} className="flex flex-1 items-center gap-6">
                <SpamVisual />
                <div>
                  <h3 className="text-xl font-semibold leading-snug text-white">
                    Spam-free
                    <br />
                    forever
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    The junk follows the throwaway address into the void
                  </p>
                </div>
              </Zone>
              <Zone index={3} y={y3} className="flex flex-1 items-center gap-6">
                <LiveVisual />
                <div>
                  <h3 className="text-xl font-semibold leading-snug text-white">
                    Real-time
                    <br />
                    inbox
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    Messages stream in live, full HTML, safely sandboxed
                  </p>
                </div>
              </Zone>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
