"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const WORD_A = "tmp".split("");
const WORD_B = "mail".split("");

function Preloader({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 200 : 1600;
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
      transition={{ duration: 0.9, ease: EASE, delay: 0.15 }}
      className="fixed inset-0 z-[100] overflow-hidden bg-black"
    >
      {/* Violet band rising from the bottom, like the footer's money shot */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-[radial-gradient(70%_120%_at_50%_130%,#6d28d9_0%,#4338ca_45%,transparent_75%)] opacity-70"
      />
      <div
        aria-hidden
        className="animate-glow-breathe pointer-events-none absolute inset-x-[20%] bottom-[-25%] h-[45%] rounded-full bg-violet-500/40 blur-[6.875rem]"
      />

      {/* Wordmark — letters rise out of a mask, serif-italic accent on "mail" */}
      <motion.div
        exit={{ y: -60, opacity: 0, filter: "blur(6px)" }}
        transition={{ duration: 0.45, ease: EASE }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <h1 className="flex items-baseline gap-[0.18em] overflow-hidden py-2 leading-none">
          {WORD_A.map((ch, i) => (
            <motion.span
              key={`a${i}`}
              initial={{ y: "115%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.8, delay: 0.15 + i * 0.07, ease: EASE }}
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
              transition={{ duration: 0.8, delay: 0.4 + i * 0.07, ease: EASE }}
              className="inline-block font-[family-name:var(--font-playfair)] italic text-violet-200/90 text-[clamp(3.5rem,11vw,9rem)]"
            >
              {ch}
            </motion.span>
          ))}
        </h1>
      </motion.div>

      {/* Eyebrow */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="absolute left-6 top-6 text-[10px] uppercase tracking-[0.35em] text-zinc-500 md:left-10 md:top-10"
      >
        Private · Disposable · Gone in an hour
      </motion.p>

      {/* Giant counter, bottom-right */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
        className="absolute bottom-4 right-6 text-[clamp(3rem,9vw,7rem)] font-extralight leading-none tabular-nums tracking-tight text-white/25 md:right-10"
      >
        {progress}
      </motion.p>

      {/* Progress bar along the bottom edge */}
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
      {/* Remount on reveal so all entrance animations start the moment the curtain lifts */}
      <div key={loaded ? "revealed" : "loading"}>{children}</div>
    </>
  );
}
