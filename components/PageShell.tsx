"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const WORD_A = "tmp".split("");
const WORD_B = "mail".split("");

// Reduced from 1600ms → 800ms. Shorter splash = better Speed Index on production.
// (Do NOT test Speed Index on `npm run dev` — dev builds are unoptimized and
// will always score ~10-15 pts lower than the deployed production build.)
const PRELOADER_DURATION_MS = 800;

function Preloader({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 0 : PRELOADER_DURATION_MS;

    if (duration === 0) {
      setProgress(100);
      onDone();
      return;
    }

    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / duration);
      setProgress(Math.round((1 - Math.pow(1 - k, 3)) * 100));
      if (k < 1) raf = requestAnimationFrame(tick);
      else onDone();
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = "";
    };
  }, [onDone]);

  return (
    <motion.div
      exit={{ y: "-100%" }}
      // Faster exit curtain: 0.9s → 0.5s
      transition={{ duration: 0.5, ease: EASE, delay: 0.1 }}
      className="fixed inset-0 z-[100] overflow-hidden bg-black"
    >
      {/* Violet band */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-[radial-gradient(70%_120%_at_50%_130%,#6d28d9_0%,#4338ca_45%,transparent_75%)] opacity-70"
      />
      <div
        aria-hidden
        className="animate-glow-breathe pointer-events-none absolute inset-x-[20%] bottom-[-25%] h-[45%] rounded-full bg-violet-500/40 blur-[6.875rem]"
      />

      {/* Wordmark */}
      <motion.div
        exit={{ y: -60, opacity: 0, filter: "blur(6px)" }}
        transition={{ duration: 0.35, ease: EASE }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <h1 className="flex items-baseline gap-[0.18em] overflow-hidden py-2 leading-none">
          {WORD_A.map((ch, i) => (
            <motion.span
              key={`a${i}`}
              initial={{ y: "115%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 + i * 0.05, ease: EASE }}
              className="inline-block font-medium tracking-tight text-white font-[family-name:var(--font-space-grotesk)] text-[clamp(3.5rem,11vw,9rem)]"
            >
              {ch}
            </motion.span>
          ))}
          <span aria-hidden className="w-[0.12em]" />
          {WORD_B.map((ch, i) => (
            <motion.span
              key={`b${i}`}
              initial={{ y: "115%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.55, delay: 0.22 + i * 0.05, ease: EASE }}
              className="inline-block font-[family-name:var(--font-playfair)] italic text-violet-200/90 text-[clamp(3.5rem,11vw,9rem)]"
            >
              {ch}
            </motion.span>
          ))}
        </h1>
      </motion.div>

      {/* Counter */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.4, delay: 0.2, ease: EASE }}
        className="absolute bottom-4 right-6 text-[clamp(3rem,9vw,7rem)] font-extralight leading-none tabular-nums tracking-tight text-white/25 md:right-10"
      >
        {progress}
      </motion.p>

      {/* Progress bar */}
      <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/10 md:h-2">
        <div
          className="h-full origin-left bg-gradient-to-r from-violet-500 via-fuchsia-400 to-violet-300 shadow-[0_0_16px_2px_rgba(167,139,250,0.7)] transition-transform duration-100 ease-out"
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      </div>
    </motion.div>
  );
}

export default function PageShell({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      <AnimatePresence>
        {!loaded && <Preloader onDone={() => setLoaded(true)} />}
      </AnimatePresence>
      {/* IMPORTANT: key prop forces React to remount children the moment the
          preloader exits — this is what triggers all Hero/Nav entrance
          animations to play from their initial state on reveal. Without this,
          animations fire hidden under the overlay and users see nothing. */}
      <div key={loaded ? "revealed" : "hidden"}>{children}</div>
    </>
  );
}
