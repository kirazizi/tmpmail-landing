"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Coffee,
  Copy,
  Globe,
  Hourglass,
  Lock,
  Mail,
  Play,
  RefreshCw,
  RotateCw,
  Settings,
  ShieldCheck,
  Sun,
} from "lucide-react";
import Image from "next/image";
import { Parallax } from "@/components/motion";
import Tilt from "@/components/Tilt";
import BetaModal from "@/components/BetaModal";
import { site } from "@/lib/site";

const EASE = [0.22, 1, 0.36, 1] as const;

const ramp = (p: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (p - from) / (to - from)));

// Mirrors the mobile app's SegmentBar: 18 bars on a sine-wave envelope,
// opacity brightening left-to-right (min(0.55 + i/30, 1)). `h` is in px,
// converted to rem at render time so it scales with the page's root font.
const SEGMENT_BAR = Array.from({ length: 18 }, (_, i) => ({
  h: Math.round((18 + 10 * Math.sin(i * 0.7)) * 0.55),
  o: Math.min(0.55 + i / 30, 1),
}));

const INBOX = [
  { from: "GitHub", text: "Your verification code is 924-118", time: "now" },
  { from: "Figma", text: "Confirm your email address", time: "1m" },
  { from: "Netlify", text: "Welcome! Verify to get started", time: "3m" },
  { from: "Vercel", text: "Sign-in verification", time: "6m" },
];

/* ---------- animation helpers ---------- */

const inView = { once: true, margin: "-10%" as const };

/** Headline revealed line by line with a blur settle. */
function Lines({ lines, delay }: { lines: string[]; delay: number }) {
  return (
    <>
      {lines.map((line, i) => (
        <motion.span
          key={line}
          className="block"
          initial={{ opacity: 0, y: 26, filter: "blur(8px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={inView}
          transition={{ duration: 0.7, delay: delay + i * 0.14, ease: EASE }}
        >
          {line}
        </motion.span>
      ))}
    </>
  );
}

/** Paragraph with a staggered word reveal. */
function Words({ text, delay }: { text: string; delay: number }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={inView}
          transition={{ duration: 0.35, delay: delay + i * 0.018 }}
        >
          {w}{" "}
        </motion.span>
      ))}
    </>
  );
}

/** Timer that counts up to 42:17 when scrolled into view, then holds. */
function CountUpTimer({ className = "" }: { className?: string }) {
  const TARGET = 42 * 60 + 17;
  const ref = useRef<HTMLSpanElement | null>(null);
  const [val, setVal] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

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
      return () => clearInterval(interval);
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t: number) => {
          const k = Math.min(1, (t - t0) / 1400);
          setVal(Math.round(TARGET * (1 - Math.pow(1 - k, 3))));
          if (k < 1) raf = requestAnimationFrame(tick);
          else startTicking();
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(interval);
      io.disconnect();
    };
  }, []);

  const mm = String(Math.floor(val / 60)).padStart(2, "0");
  const ss = String(val % 60).padStart(2, "0");
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {mm}
      <span className="text-violet-400">:</span>
      {ss}
    </span>
  );
}

/** Light band slowly traveling across the device glass. */
function Reflection() {
  return (
    <span
      aria-hidden
      className="animate-reflection pointer-events-none absolute inset-y-[-20%] left-0 z-30 w-[45%] bg-gradient-to-r from-transparent via-white/[0.07] to-transparent"
    />
  );
}

/** Concentric rings: scale in, then pulse between 15% and 30% opacity. */
function Ripples() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={inView}
      transition={{ duration: 1.2, ease: EASE }}
      className="pointer-events-none absolute right-[-10%] top-[-30%] h-[43.75rem] w-[43.75rem]"
    >
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="animate-rings-pulse absolute rounded-full border border-white"
          style={{ inset: `${i * 90}px`, animationDelay: `${i * 0.9}s` }}
        />
      ))}
    </motion.div>
  );
}

/* ---------- section ---------- */

export default function Showcase() {
  const [betaOpen, setBetaOpen] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [p, setP] = useState(0);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      const el = sectionRef.current;
      if (!el) return;
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      setP(Math.min(1, Math.max(0, -el.getBoundingClientRect().top / total)));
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
  }, []);

  // As the second card slides up and covers the first, the first
  // recedes: slightly smaller and darker, like a buried deck card.
  // On mobile the sticky effect doesn't activate, so buried stays near 0.
  const buried = ramp(p, 0.15, 0.9);

  return (
    <section id="apps" ref={sectionRef} className="relative bg-black">
      <div className="mx-auto max-w-6xl px-4">
        {/* ——— Card 1: Mobile app ——— */}
        <div className="md:sticky md:top-0 md:flex md:h-dvh md:items-center py-6 md:py-0">
          <div
            className="w-full origin-top"
            style={{
              transform: `scale(${1 - 0.06 * buried})`,
              filter: `brightness(${1 - 0.45 * buried})`,
            }}
          >
          <motion.div
            className="w-full"
            initial={{ opacity: 0, y: 60, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={inView}
            transition={{ duration: 1, ease: EASE }}
          >
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#1a0b38] md:rounded-[2.5rem]">
              {/* Breathing gradient backdrop */}
              <div className="animate-bg-drift absolute inset-[-12%] bg-[radial-gradient(130%_160%_at_80%_-20%,#8b5cf6_0%,#6d28d9_30%,#3b0f7a_65%,#1a0b38_100%)]" />
              <Ripples />

              <div className="relative grid items-center gap-6 md:grid-cols-2 md:[grid-template-rows:auto]">
                <Parallax speed={0.02} className="p-6 md:p-16">
                  <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={inView}
                    transition={{ duration: 0.6, delay: 0.15 }}
                    className="text-xs font-semibold uppercase tracking-wider text-violet-300 md:text-sm md:normal-case md:tracking-normal md:text-violet-200/80"
                  >
                    For your pocket
                  </motion.p>
                  <h2 className="mt-2 text-2xl font-bold leading-tight tracking-tight text-white md:mt-4 md:text-5xl">
                    <Lines lines={["Your inbox,", "in your pocket"]} delay={0.3} />
                  </h2>
                  <p className="mt-3 max-w-md text-xs leading-relaxed text-violet-100/70 md:mt-5 md:text-base">
                    <Words
                      text="The Tmp Mail app for Android and iOS adds push notifications, so verification codes reach you the second they arrive — no refreshing, no waiting."
                      delay={0.6}
                    />
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2.5 md:mt-8 md:gap-3">
                    {/* iOS — Coming Soon */}
                    <motion.span
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300, damping: 18, delay: 0.95 } }}
                      viewport={inView}
                      className="inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white/35"
                    >
                      <Image
                        src="/apple_1240942.png"
                        alt="Apple logo"
                        width={32}
                        height={32}
                        className="h-4 w-4"
                        style={{ filter: "brightness(0) invert(1)", opacity: 0.35 }}
                      />
                      iOS Coming Soon
                    </motion.span>
                    {/* Android — opens beta modal */}
                    <motion.button
                      type="button"
                      aria-label="Open Android Beta signup modal"
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300, damping: 18, delay: 1.05 } }}
                      viewport={inView}
                      whileHover={{ y: -4, scale: 1.03 }}
                      onClick={() => setBetaOpen(true)}
                      className="animate-glow-pulse inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 md:bg-white/10 md:backdrop-blur"
                    >
                      <Play size="1rem" className="fill-current" />
                      Google Play
                    </motion.button>
                  </div>
                </Parallax>

                {/* Phone mockup — cropped top peek on mobile, full on desktop */}
                <Parallax speed={0.06} className="relative flex justify-center overflow-hidden h-[14rem] mt-2 md:h-auto md:overflow-visible md:justify-end md:pr-20 md:mt-0">
                  {/* Ambient glow behind the phone */}
                  <div className="animate-glow-breathe pointer-events-none absolute right-[8%] top-1/2 h-[23.75rem] w-[20rem] -translate-y-1/2 rounded-full bg-violet-400/30 blur-[6.25rem]" />

                  <motion.div
                    initial={{ opacity: 0, y: 80, scale: 0.9, rotate: 3 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                    viewport={inView}
                    transition={{ duration: 1, delay: 0.35, ease: EASE }}
                    className="mt-4 md:-mb-28"
                  >
                    <div className="animate-float-phone">
                      <Tilt>
                        <div className="relative w-[13.5rem] overflow-hidden rounded-[2.5rem] border-[4px] border-zinc-800 bg-zinc-950 shadow-[0_30px_90px_-15px_rgba(0,0,0,0.8)] transition-shadow duration-300 hover:shadow-[0_40px_140px_-20px_rgba(139,92,246,0.55)] md:w-[16.875rem] md:rounded-[3rem] md:border-[6px]">
                          <Reflection />
                          <div className="absolute left-1/2 top-3 z-20 h-6 w-24 -translate-x-1/2 rounded-full border border-zinc-800 bg-zinc-900" />
                          <div className="flex h-[32.5rem] flex-col gap-2 bg-[#0a0a0c] px-4 pb-5 pt-12">
                            {/* Top bar */}
                            <motion.div
                              initial={{ opacity: 0, y: 16 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              viewport={inView}
                              transition={{ duration: 0.5, delay: 1.0, ease: EASE }}
                              className="flex items-center justify-between"
                            >
                              <div className="flex items-center gap-1">
                                <Image
                                  src="/LogoTmpmail.png"
                                  alt="Tmp Mail app logo"
                                  width={22}
                                  height={22}
                                  className="h-[1.375rem] w-[1.375rem]"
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
                              initial={{ opacity: 0, y: 16 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              viewport={inView}
                              transition={{ duration: 0.5, delay: 1.05, ease: EASE }}
                              className="mt-1 text-base font-bold leading-tight tracking-tight text-[#f4f3f8]"
                            >
                              A fresh address,
                              <br />
                              <span className="text-[#b8acff]">just for this.</span>
                            </motion.h4>

                            {/* Address card */}
                            <motion.div
                              initial={{ opacity: 0, y: 16 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              viewport={inView}
                              transition={{ duration: 0.5, delay: 1.1, ease: EASE }}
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
                              initial={{ opacity: 0, y: 16 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              viewport={inView}
                              transition={{ duration: 0.5, delay: 1.2, ease: EASE }}
                              className="flex items-center justify-between rounded-2xl bg-[#7c6af5]/[0.14] p-2.5"
                            >
                              <div>
                                <p className="text-[0.5625rem] font-bold uppercase tracking-widest text-[#b8acff]">
                                  Expires in
                                </p>
                                <CountUpTimer className="mt-0.5 block font-mono text-xl font-bold leading-none tracking-tight text-[#f4f3f8]" />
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
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={inView}
                                transition={{ duration: 0.5, delay: 1.3, ease: EASE }}
                                className="flex flex-1 flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#1b1b21] p-2.5"
                              >
                                <div>
                                  <p className="text-lg font-bold leading-none tracking-tight text-[#f4f3f8]">
                                    {INBOX.length}
                                  </p>
                                  <p className="mt-1.5 text-[0.5625rem] font-bold text-[#f4f3f8]">
                                    Open inbox
                                  </p>
                                  <p className="mt-0.5 text-[0.5rem] text-[#8a8896]">
                                    {INBOX.length} new · just now
                                  </p>
                                </div>
                                <span className="mt-2 flex h-5 w-5 shrink-0 items-center justify-center self-end rounded-full bg-[#141418]">
                                  <ArrowRight size="0.5625rem" className="text-[#f4f3f8]" />
                                </span>
                              </motion.div>
                              <motion.div
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={inView}
                                transition={{ duration: 0.5, delay: 1.35, ease: EASE }}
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
                </Parallax>
              </div>
            </div>
          </motion.div>
          </div>
        </div>

        {/* ——— Card 2: Web app — slides up and covers card 1 ——— */}
        <div className="md:sticky md:top-0 md:flex md:h-dvh md:items-center py-6 md:py-0">
          <motion.div
            className="w-full"
            initial={{ opacity: 0, y: 60, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={inView}
            transition={{ duration: 1, ease: EASE }}
          >
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#12081f] shadow-[0_-30px_80px_-20px_rgba(0,0,0,0.8)] md:rounded-[2.5rem]">
              <div className="animate-bg-drift absolute inset-[-12%] bg-[radial-gradient(130%_160%_at_20%_-20%,#6d28d9_0%,#4c1d95_30%,#2e1065_60%,#12081f_100%)]" />
              <Ripples />

              <div className="relative grid items-center gap-6 md:grid-cols-[1fr_1.2fr]">
                <Parallax speed={0.02} className="p-6 md:p-16">
                  <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={inView}
                    transition={{ duration: 0.6, delay: 0.15 }}
                    className="text-xs font-semibold uppercase tracking-wider text-violet-300 md:text-sm md:normal-case md:tracking-normal md:text-violet-200/80"
                  >
                    For your browser
                  </motion.p>
                  <h2 className="mt-2 text-2xl font-bold leading-tight tracking-tight text-white md:mt-4 md:text-5xl">
                    <Lines lines={["Full power,", "zero installs"]} delay={0.3} />
                  </h2>
                  <p className="mt-3 max-w-md text-xs leading-relaxed text-violet-100/70 md:mt-5 md:text-base">
                    <Words
                      text="The web app runs in any browser — generate an address, watch messages stream in live, and read full HTML emails safely sandboxed."
                      delay={0.6}
                    />
                  </p>
                  <motion.a
                    href={site.webApp}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={inView}
                    whileHover={{ y: -4, scale: 1.03 }}
                    transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.95 }}
                    className="animate-glow-pulse group mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-violet-100 md:mt-8 md:px-6 md:py-3.5 md:text-sm"
                  >
                    Open Web App
                    <ArrowUpRight
                      size="1rem"
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </motion.a>
                </Parallax>

                {/* Browser mockup — cropped top peek on mobile, full on desktop */}
                <Parallax speed={0.05} className="relative overflow-hidden h-[13rem] mt-2 md:h-auto md:overflow-visible md:-mr-16 md:mt-0">
                  <motion.div
                    initial={{ opacity: 0, y: 80, scale: 0.92 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={inView}
                    whileHover={{ y: -6 }}
                    transition={{ duration: 1, delay: 0.35, ease: EASE }}
                    className="relative mt-4 ml-4 overflow-hidden rounded-t-2xl border border-white/10 bg-[#100c18] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.8)] md:-mb-16 md:ml-0"
                  >
                    <Reflection />
                    {/* Window chrome */}
                    <div className="flex items-center gap-3 border-b border-white/10 bg-white/5 px-4 py-3">
                      <span className="flex gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                        <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                        <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                      </span>
                      <span className="flex items-center gap-2 rounded-full bg-black/40 px-3 py-1 text-[0.6875rem] text-zinc-400">
                        <Globe size="0.6875rem" className="text-violet-300" />
                        app.tmpmail.dev
                      </span>
                    </div>
                    <div className="p-6 md:p-8">
                      {/* In-page site header, mirroring the real app */}
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-white">
                          tmpmail<span className="text-violet-400">.dev</span>
                        </p>
                        <div className="hidden items-center gap-5 text-xs text-zinc-400 sm:flex">
                          <span>Home</span>
                          <span>About</span>
                          <span>Contact</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-400">
                            <Sun size="0.75rem" />
                          </span>
                          <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[0.6875rem] text-zinc-300 sm:flex">
                            <Coffee size="0.75rem" /> Buy Me a Coffee
                          </span>
                        </div>
                      </div>

                      {/* Headline, mirroring the real app's hero copy */}
                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={inView}
                        transition={{ duration: 0.5, delay: 0.9, ease: EASE }}
                        className="mt-8 text-center"
                      >
                        <h3 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
                          Tmp Mail<span className="text-violet-400">.</span>
                        </h3>
                        <p className="mx-auto mt-2 max-w-xs text-[0.6875rem] leading-relaxed text-zinc-400 md:max-w-sm md:text-xs">
                          Instant, disposable email addresses to keep your personal inbox
                          clean and secure.
                        </p>
                      </motion.div>

                      <div className="mt-6 grid gap-4 md:grid-cols-2">
                        {/* Temporary address card */}
                        <motion.div
                          initial={{ opacity: 0, y: 16 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={inView}
                          transition={{ duration: 0.5, delay: 1.0, ease: EASE }}
                          className="rounded-2xl border border-white/10 bg-white/5 p-4"
                        >
                          <p className="text-[0.625rem] font-semibold uppercase tracking-widest text-zinc-500">
                            Your temporary address
                          </p>
                          <div className="mt-2 flex items-center gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2.5">
                            <span className="flex-1 truncate font-mono text-xs text-zinc-100">
                              brave-falcon-42@tmpmail.dev
                            </span>
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/10 text-zinc-300">
                              <Copy size="0.75rem" />
                            </span>
                          </div>
                          <div className="mt-3 grid grid-cols-2 gap-2">
                            <div className="rounded-xl border border-white/10 bg-black/20 p-2.5">
                              <p className="flex items-center gap-1 text-[0.5625rem] text-zinc-500">
                                <Clock size="0.625rem" /> Expires in
                              </p>
                              <CountUpTimer className="mt-1 block font-mono text-sm font-bold text-white" />
                            </div>
                            <div className="rounded-xl border border-white/10 bg-black/20 p-2.5">
                              <p className="text-[0.5625rem] text-zinc-500">Need new?</p>
                              <p className="mt-1 flex items-center gap-1 text-sm font-bold text-white">
                                <RotateCw size="0.75rem" className="text-violet-300" /> Reset
                              </p>
                            </div>
                          </div>
                          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-[0.625rem] text-zinc-400">
                            <span className="flex items-center gap-3">
                              <span className="flex items-center gap-1">
                                <ShieldCheck size="0.6875rem" className="text-emerald-400" />
                                Secure
                              </span>
                              <span className="flex items-center gap-1">
                                <Hourglass size="0.6875rem" className="text-amber-400" />
                                1 Hour Limit
                              </span>
                            </span>
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          </div>
                        </motion.div>

                        {/* Inbox — empty state, mirroring the real web app exactly */}
                        <motion.div
                          initial={{ opacity: 0, y: 16 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={inView}
                          transition={{ duration: 0.5, delay: 1.1, ease: EASE }}
                          className="overflow-hidden rounded-2xl border border-white/10 bg-white/5"
                        >
                          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                            <p className="text-sm font-semibold text-white">Inbox</p>
                            <RefreshCw size="0.875rem" className="text-zinc-500" />
                          </div>
                          <div className="flex flex-col items-center p-6 text-center">
                            <div className="relative mb-3">
                              <div className="absolute inset-0 rounded-full bg-violet-500/20 blur-xl" />
                              <div className="relative rounded-2xl border border-white/10 bg-white/5 p-3">
                                <Mail size="1.125rem" className="text-zinc-400" />
                              </div>
                            </div>
                            <p className="text-sm font-medium text-white">Inbox Empty</p>
                            <p className="mt-1 max-w-[13rem] text-[0.6875rem] text-zinc-500">
                              We are listening for incoming messages. They will appear here
                              automatically.
                            </p>
                            <div className="mt-4 flex items-center gap-1.5 text-[0.625rem] font-medium text-violet-300">
                              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-400" />
                              Waiting for mail…
                            </div>
                          </div>
                        </motion.div>
                      </div>
                    </div>
                  </motion.div>
                </Parallax>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      <BetaModal open={betaOpen} onClose={() => setBetaOpen(false)} />
    </section>
  );
}
