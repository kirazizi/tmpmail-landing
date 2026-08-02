"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Copy, Lock, Play, RotateCw, Settings } from "lucide-react";
import Image from "next/image";
import Tilt from "@/components/Tilt";
import Globe from "@/components/Globe";
import ScrollCue from "@/components/ScrollCue";
import BetaModal from "@/components/BetaModal";
import { site } from "@/lib/site";

const EASE = [0.22, 1, 0.36, 1] as const;

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.35'/%3E%3C/svg%3E\")";

// Deterministic atmospheric particles (golden-angle spread).
const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 137.5) % 100}%`,
  top: `${(i * 61.8 + 15) % 90}%`,
  size: 2 + (i % 3),
  duration: 7 + (i % 5) * 1.5,
  delay: (i % 7) * 0.9,
}));

const TITLE = "tmp mail";

/** Counts up to 42:17 once mounted, then holds. */
function CountUp() {
  const TARGET = 42 * 60 + 17;
  const [val, setVal] = useState(0);

  useEffect(() => {
    let raf = 0;
    let interval = 0;

    // Live countdown, ticking down once a second and wrapping like the
    // real app's timer does once its reveal animation settles.
    const startTicking = () => {
      interval = window.setInterval(() => {
        setVal((s) => (s > 0 ? s - 1 : 59 * 60 + 59));
      }, 1000);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVal(TARGET);
      startTicking();
    } else {
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0 - 100) / 400); // starts quickly for fast LCP
        if (k > 0) setVal(Math.round(TARGET * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(tick);
        else startTicking();
      };
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(interval);
    };
  }, []);

  const mm = String(Math.floor(val / 60)).padStart(2, "0");
  const ss = String(val % 60).padStart(2, "0");
  return (
    <span className="mt-0.5 block font-mono text-xl font-bold leading-none tracking-tight tabular-nums text-[#f4f3f8]">
      {mm}:{ss}
    </span>
  );
}

const screenItem = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: EASE },
});

// Mirrors the mobile app's SegmentBar: 18 bars on a sine-wave envelope,
// opacity brightening left-to-right (min(0.55 + i/30, 1)). `h` is in px,
// converted to rem at render time so it scales with the page's root font.
const SEGMENT_BAR = Array.from({ length: 18 }, (_, i) => ({
  h: Math.round((18 + 10 * Math.sin(i * 0.7)) * 0.55),
  o: Math.min(0.55 + i / 30, 1),
}));

export default function Hero() {
  const [betaOpen, setBetaOpen] = useState(false);
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // Layered scroll depth: background lags most, phone leads.
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const blobY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, 50]);
  const phoneY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const phoneScale = useTransform(scrollYProgress, [0, 0.9], [1, 0.9]);
  const glowFade = useTransform(scrollYProgress, [0.45, 0.95], [1, 0]);

  // Snap scrolling: a scroll inside the hero always resolves to the next
  // section (down) or back to the top (up) — never parks halfway between.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Desktop-only: on touch devices this fights native momentum scrolling
    // and can strand content (e.g. the CTA card) off-screen mid-snap.
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let animating = false;
    const snapTo = (top: number) => {
      animating = true;
      window.scrollTo({ top, behavior: "smooth" });
      window.setTimeout(() => (animating = false), 900);
    };
    const heroHeight = () => ref.current?.offsetHeight ?? window.innerHeight;

    const onWheel = (e: WheelEvent) => {
      const h = heroHeight();
      if (animating) {
        if (window.scrollY < h) e.preventDefault();
        return;
      }
      if (window.scrollY >= h - 1) return;
      if (e.deltaY > 2) {
        e.preventDefault();
        snapTo(h);
      } else if (e.deltaY < -2 && window.scrollY > 0) {
        e.preventDefault();
        snapTo(0);
      }
    };

    // Touch / keyboard / scrollbar fallback: when a scroll settles inside
    // the hero, finish it toward the nearest edge.
    let settle = 0;
    const onScroll = () => {
      if (animating) return;
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        const h = heroHeight();
        const y = window.scrollY;
        if (y > 8 && y < h - 8) snapTo(y > h * 0.25 ? h : 0);
      }, 150);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(settle);
    };
  }, []);

  return (
    <section
      id="top"
      ref={ref}
      className="relative h-[100svh] min-h-[37.5rem] overflow-hidden bg-[#07050e] md:min-h-[43.75rem]"
    >
      {/* Deep-space base: faint violet nebula high, black at the edges */}
      <motion.div style={{ y: bgY, opacity: glowFade }} className="absolute inset-0">
        <div className="absolute inset-[-10%] bg-[radial-gradient(70%_55%_at_50%_0%,#1c0f3a_0%,#0b0618_50%,#050208_100%)]" />
        <div className="animate-ambient absolute left-1/2 top-[8%] h-[40%] w-[70%] rounded-full bg-violet-700/15 blur-[8.125rem]" />
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.05] mix-blend-overlay"
          style={{ backgroundImage: NOISE }}
        />
      </motion.div>

      {/* Soft gradient seam into the black section below */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-48 bg-gradient-to-b from-transparent via-[#07050e]/70 to-black md:h-64" />

      {/* Atmospheric particles */}
      <div className="pointer-events-none absolute inset-0">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="animate-particle absolute rounded-full bg-violet-200"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Wordmark + subtitle */}
      <motion.div
        style={{ y: titleY }}
        className="relative z-[2] flex flex-col items-center px-4 pt-24 text-center md:pt-28"
      >
        <motion.h1
          initial={{ opacity: 0.8, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: EASE }}
          className="lowercase font-semibold tracking-tight leading-none text-white font-[family-name:var(--font-space-grotesk)] text-[clamp(3.25rem,9.5vw,8rem)] [text-shadow:0_0_60px_rgba(196,181,253,0.4)]"
        >
          {TITLE}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0.5, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05, ease: EASE }}
          className="mt-3 text-lg font-medium text-violet-100/85 md:text-2xl"
        >
          One click. One hour. Zero trace.
        </motion.p>

        {/* Mobile-Native App Download CTA Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: EASE }}
          className="mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:hidden"
        >
          <motion.button
            type="button"
            aria-label="Open Android Beta signup modal"
            onClick={() => setBetaOpen(true)}
            whileTap={{ scale: 0.95 }}
            className="animate-glow-pulse inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-xl transition-all hover:bg-white/20"
          >
            <Play size="0.875rem" className="fill-current" />
            Google Play
          </motion.button>
          <span className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white/50 backdrop-blur-md">
            <Image
              src="/apple_1240942.png"
              alt="Apple logo"
              width={24}
              height={24}
              className="h-[0.875rem] w-[0.875rem]"
              style={{ filter: "brightness(0) invert(1)", opacity: 0.5 }}
            />
            iOS Soon
          </span>
        </motion.div>
      </motion.div>

      {/* Dotted Earth rising from the bottom — atmosphere rim + rotating dot globe */}
      <motion.div
        style={{ y: blobY, opacity: glowFade }}
        className="pointer-events-none absolute left-1/2 top-[42%] z-[1] w-[min(125vw,71.875rem)] -translate-x-1/2"
      >
        <motion.div
          initial={{ opacity: 0.3, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.05, ease: EASE }}
          className="relative aspect-square"
        >
          {/* Halo bloom behind the sphere */}
          <div className="animate-glow-breathe absolute inset-[-6%] rounded-full bg-violet-600/25 blur-[8.75rem]" />
          {/* Atmosphere: dark body with a glowing violet rim */}
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(closest-side,rgba(15,7,36,0.94)_58%,rgba(76,29,149,0.5)_86%,rgba(167,139,250,0.85)_97.5%,transparent_101%)] shadow-[0_-30px_140px_-10px_rgba(139,92,246,0.5)]" />
          {/* Rotating dotted continents — hidden on mobile via CSS for zero layout shift */}
          <Globe className="hidden md:block absolute inset-[3.5%] h-[93%] w-[93%]" />
          {/* Light falls from above — the lower half sinks into shadow */}
          <div className="absolute inset-0 rounded-full bg-[linear-gradient(to_bottom,transparent_35%,rgba(4,2,10,0.9)_80%)]" />
        </motion.div>
      </motion.div>

      {/* Phone — focal point */}
      <div className="absolute left-1/2 top-[45%] z-10 -translate-x-1/2">
        <motion.div style={{ y: phoneY, scale: phoneScale }}>
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.9, rotate: 4 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: -6 }}
            transition={{ duration: 0.7, delay: 0.25, ease: EASE }}
          >
            <div className="animate-float-phone">
              <Tilt lift={6} max={7}>
                <div className="relative w-[14.375rem] overflow-hidden rounded-[2.5rem] border-[5px] border-zinc-800 bg-zinc-950 shadow-[0_50px_150px_-20px_rgba(10,4,30,0.95)] transition-shadow duration-300 hover:shadow-[0_50px_160px_-20px_rgba(139,92,246,0.6)] md:w-[16.875rem]">
                  {/* Glass reflection traveling across the display */}
                  <span
                    aria-hidden
                    className="animate-reflection pointer-events-none absolute inset-y-[-20%] left-0 z-30 w-[45%] bg-gradient-to-r from-transparent via-white/[0.08] to-transparent"
                  />
                  <div className="absolute left-1/2 top-2.5 z-20 h-5 w-24 -translate-x-1/2 rounded-full border border-zinc-800 bg-zinc-900" />

                  <div className="flex h-[30.625rem] flex-col gap-2 bg-[#0a0a0c] px-4 pb-5 pt-12 md:h-[32.5rem]">
                    {/* Top bar */}
                    <motion.div {...screenItem(0.35)} className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Image
                          src="/LogoTmpmail.png"
                          alt="Tmp Mail app logo"
                          width={22}
                          height={22}
                          className="h-[1.375rem] w-[1.375rem]"
                          priority
                        />
                        <p className="text-xs font-bold tracking-tight text-[#f4f3f8]">
                          TmpMail<span className="text-[#8a7afa]">.</span>
                        </p>
                      </div>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/[0.07] bg-[#141418]">
                        <Image
                          src="/premium.png"
                          alt="Premium badge"
                          width={14}
                          height={14}
                          className="h-[0.875rem] w-[0.875rem]"
                        />
                      </span>
                    </motion.div>

                    {/* Greeting */}
                    <motion.h4
                      {...screenItem(0.4)}
                      className="mt-1 text-base font-bold leading-tight tracking-tight text-[#f4f3f8]"
                    >
                      A fresh address,
                      <br />
                      <span className="text-[#b8acff]">just for this.</span>
                    </motion.h4>

                    {/* Address card */}
                    <motion.div
                      {...screenItem(0.45)}
                      className="relative mt-1 flex flex-1 flex-col justify-center gap-3 overflow-hidden rounded-[1.5rem] bg-[#141418] p-3"
                    >
                      <div className="pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full bg-[#7c6af5]/30 blur-2xl" />
                      <div className="pointer-events-none absolute -bottom-8 -left-8 h-16 w-16 rounded-full bg-[#f5a623]/25 blur-2xl" />
                      <div className="relative">
                        <div className="flex items-center justify-between">
                          <p className="text-[0.5625rem] font-bold uppercase tracking-widest text-[#8a8896]">
                            Your address
                          </p>
                          <span className="flex items-center gap-1 rounded-full border border-white/[0.06] bg-white/5 px-2 py-0.5 text-[0.5625rem] font-semibold text-[#c9c7d2]">
                            <Lock size="0.4375rem" /> Encrypted
                          </span>
                        </div>
                        <p className="mt-1.5 text-[0.5625rem] text-[#555463]">
                          Your private inbox, no signup needed.
                        </p>
                      </div>
                      <div className="relative">
                        <p className="truncate text-xl font-bold leading-none tracking-tight text-[#f4f3f8]">
                          brave-falcon-42
                        </p>
                        <p className="mt-1 text-sm text-[#b8acff]">@tmpmail.dev</p>
                      </div>
                      <div className="relative flex items-center gap-2">
                        <span className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#8a7afa] py-1.5 text-[0.625rem] font-bold text-[#0a0a0c] shadow-[0_6px_16px_-4px_rgba(124,106,245,0.6)]">
                          <Copy size="0.625rem" /> Copy address
                        </span>
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/[0.07] bg-[#1b1b21] text-[#f4f3f8]">
                          <RotateCw size="0.6875rem" />
                        </span>
                      </div>
                    </motion.div>

                    {/* Timer card */}
                    <motion.div
                      {...screenItem(0.5)}
                      className="flex items-center justify-between rounded-2xl bg-[#7c6af5]/[0.14] p-2.5"
                    >
                      <div>
                        <p className="text-[0.5625rem] font-bold uppercase tracking-widest text-[#b8acff]">
                          Expires in
                        </p>
                        <CountUp />
                        <p className="mt-0.5 text-[0.5625rem] text-[#b8acff]">
                          Fresh · auto-rotates
                        </p>
                      </div>
                      <div className="flex items-end gap-[0.125rem]">
                        {SEGMENT_BAR.map((bar, i) => (
                          <span
                            key={i}
                            className="w-[0.125rem] rounded-full bg-[#b8acff]"
                            style={{ height: `${bar.h / 16}rem`, opacity: bar.o }}
                          />
                        ))}
                      </div>
                    </motion.div>

                    {/* CTA cards */}
                    <div className="flex gap-2">
                      <motion.div
                        {...screenItem(0.55)}
                        className="flex flex-1 flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#1b1b21] p-2.5"
                      >
                        <div>
                          <p className="text-lg font-bold leading-none tracking-tight text-[#f4f3f8]">
                            4
                          </p>
                          <p className="mt-1.5 text-[0.5625rem] font-bold text-[#f4f3f8]">
                            Open inbox
                          </p>
                          <p className="mt-0.5 text-[0.5rem] text-[#8a8896]">4 new · just now</p>
                        </div>
                        <span className="mt-2 flex h-5 w-5 shrink-0 items-center justify-center self-end rounded-full bg-[#141418]">
                          <ArrowRight size="0.5625rem" className="text-[#f4f3f8]" />
                        </span>
                      </motion.div>
                      <motion.div
                        {...screenItem(0.6)}
                        className="flex flex-1 flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#1b1b21] p-2.5"
                      >
                        <div>
                          <p className="text-xs font-bold leading-none tracking-tight text-[#f4f3f8]">
                            Settings
                          </p>
                          <p className="mt-1.5 text-[0.5625rem] font-bold text-[#c9c7d2]">
                            Customize
                          </p>
                          <p className="mt-0.5 text-[0.5rem] text-[#8a8896]">
                            Theme · expiry · alerts
                          </p>
                        </div>
                        <span className="mt-2 flex h-5 w-5 shrink-0 items-center justify-center self-end rounded-full bg-[#141418]">
                          <Settings size="0.5625rem" className="text-[#f4f3f8]" />
                        </span>
                      </motion.div>
                    </div>
                  </div>
                </div>
              </Tilt>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* CTA card — bottom right on desktop/tablet, hidden on mobile */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 20, delay: 0.45 }}
        className="hidden sm:flex sm:absolute sm:bottom-4 sm:right-4 md:right-8 z-20 items-center gap-4 rounded-2xl border border-white/15 bg-black/60 p-3 pl-4 shadow-lg shadow-black/30 backdrop-blur-xl md:bg-white/10"
      >
        <div className="text-xs">
          <p className="font-medium text-white">Get the mobile app</p>
          <p className="mt-0.5 text-violet-100/70">Push alerts the second mail lands</p>
        </div>
        <div className="flex gap-2">
          {/* iOS — Coming Soon */}
          <span className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/60">
            <Image
              src="/apple_1240942.png"
              alt="Apple logo"
              width={24}
              height={24}
              className="h-[0.875rem] w-[0.875rem]"
              style={{ filter: "brightness(0) invert(1)", opacity: 0.6 }}
            />
            iOS Coming Soon
          </span>
          {/* Android — opens beta modal */}
          <motion.button
            type="button"
            aria-label="Open Android Beta signup modal"
            onClick={() => setBetaOpen(true)}
            whileHover={{ y: -4, scale: 1.03 }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 md:bg-white/10 md:backdrop-blur"
          >
            <Play size="0.875rem" className="fill-current" />
            Google Play
          </motion.button>
        </div>
      </motion.div>

      <ScrollCue target="statement" />
      <BetaModal open={betaOpen} onClose={() => setBetaOpen(false)} />
    </section>
  );
}
