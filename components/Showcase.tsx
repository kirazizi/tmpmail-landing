"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import {
  Apple,
  ArrowUpRight,
  Bell,
  Clock,
  Copy,
  Globe,
  Mail,
  Play,
  Search,
} from "lucide-react";
import { Parallax } from "@/components/motion";
import { site } from "@/lib/site";

const EASE = [0.22, 1, 0.36, 1] as const;

const ramp = (p: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (p - from) / (to - from)));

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
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVal(TARGET);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t: number) => {
          const k = Math.min(1, (t - t0) / 1400);
          setVal(Math.round(TARGET * (1 - Math.pow(1 - k, 3))));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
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

/** 3D tilt that follows the cursor, springs back on leave. */
function Tilt({ children }: { children: ReactNode }) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 140, damping: 18 });
  const sry = useSpring(ry, { stiffness: 140, damping: 18 });

  return (
    <div
      style={{ perspective: 900 }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 10);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 8);
      }}
      onMouseLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      <motion.div
        style={{ rotateX: srx, rotateY: sry, transformStyle: "preserve-3d" }}
        whileHover={{ y: -8 }}
        transition={{ type: "spring", stiffness: 220, damping: 20 }}
      >
        {children}
      </motion.div>
    </div>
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
      className="pointer-events-none absolute right-[-10%] top-[-30%] h-[700px] w-[700px]"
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
  const buried = ramp(p, 0.15, 0.9);

  return (
    <section id="apps" ref={sectionRef} className="relative bg-black">
      <div className="mx-auto max-w-6xl px-4">
        {/* ——— Card 1: Mobile app ——— */}
        <div className="sticky top-0 flex h-screen items-center">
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

              <div className="relative grid items-center gap-6 md:grid-cols-2">
                <Parallax speed={0.02} className="p-10 pb-0 md:p-16 md:pb-16">
                  <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={inView}
                    transition={{ duration: 0.6, delay: 0.15 }}
                    className="text-sm font-medium text-violet-200/80"
                  >
                    For your pocket
                  </motion.p>
                  <h2 className="mt-4 text-4xl font-medium leading-tight tracking-tight text-white md:text-5xl">
                    <Lines lines={["Your inbox,", "in your pocket"]} delay={0.3} />
                  </h2>
                  <p className="mt-5 max-w-md text-base leading-relaxed text-violet-100/70">
                    <Words
                      text="The Tmp Mail app for Android and iOS adds push notifications, so verification codes reach you the second they arrive — no refreshing, no waiting. One tap for a fresh address, one hour until it never existed."
                      delay={0.6}
                    />
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    {[
                      {
                        href: site.appStore,
                        icon: <Apple size={18} />,
                        label: "App Store",
                        cls: "bg-white text-zinc-950 hover:bg-violet-100",
                      },
                      {
                        href: site.playStore,
                        icon: <Play size={16} className="fill-current" />,
                        label: "Google Play",
                        cls: "border border-white/25 bg-white/10 text-white backdrop-blur hover:bg-white/20",
                      },
                    ].map((b, i) => (
                      <motion.a
                        key={b.label}
                        href={b.href}
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={inView}
                        whileHover={{ y: -4, scale: 1.03 }}
                        transition={{
                          type: "spring",
                          stiffness: 300,
                          damping: 18,
                          delay: 0.95 + i * 0.1,
                        }}
                        className={`animate-glow-pulse inline-flex items-center gap-2.5 rounded-full px-5 py-3 text-sm font-semibold transition-colors ${b.cls}`}
                      >
                        {b.icon}
                        {b.label}
                      </motion.a>
                    ))}
                  </div>
                </Parallax>

                {/* Phone mockup — delayed entrance, float, tilt, reflections */}
                <Parallax speed={0.06} className="relative flex justify-center md:justify-end md:pr-20">
                  {/* Ambient glow behind the phone */}
                  <div className="animate-glow-breathe pointer-events-none absolute right-[8%] top-1/2 h-[380px] w-[320px] -translate-y-1/2 rounded-full bg-violet-400/30 blur-[100px]" />

                  <motion.div
                    initial={{ opacity: 0, y: 80, scale: 0.9, rotate: 3 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                    viewport={inView}
                    transition={{ duration: 1, delay: 0.35, ease: EASE }}
                    className="mt-4 -mb-28"
                  >
                    <div className="animate-float-phone">
                      <Tilt>
                        <div className="relative w-[270px] overflow-hidden rounded-[3rem] border-[6px] border-zinc-800 bg-zinc-950 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.8)] transition-shadow duration-300 hover:shadow-[0_40px_140px_-20px_rgba(139,92,246,0.55)]">
                          <Reflection />
                          <div className="absolute left-1/2 top-3 z-20 h-6 w-24 -translate-x-1/2 rounded-full border border-zinc-800 bg-zinc-900" />
                          <div className="flex h-[520px] flex-col gap-3 bg-gradient-to-b from-zinc-950 via-[#120a28] to-[#1a0f3c] px-4 pb-6 pt-12">
                            <motion.div
                              initial={{ opacity: 0, y: 16 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              viewport={inView}
                              transition={{ duration: 0.5, delay: 1.0, ease: EASE }}
                              className="flex items-center justify-between"
                            >
                              <div>
                                <p className="text-[11px] text-zinc-500">Welcome back</p>
                                <p className="text-sm font-semibold text-white">
                                  Your inbox is clean
                                </p>
                              </div>
                              <span className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-violet-300">
                                <Bell size={14} />
                                <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-400 opacity-75" />
                                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-violet-400" />
                                </span>
                              </span>
                            </motion.div>

                            <motion.div
                              initial={{ opacity: 0, y: 16 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              viewport={inView}
                              transition={{ duration: 0.5, delay: 1.1, ease: EASE }}
                              className="relative flex items-center gap-2 overflow-hidden rounded-xl border border-white/10 bg-white/5 p-3"
                            >
                              <span className="animate-sheen pointer-events-none absolute inset-y-0 left-1/4 w-1/2 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                              <span className="flex-1 truncate font-mono text-xs text-zinc-100">
                                brave-falcon-42@tmpmail.dev
                              </span>
                              <Copy size={13} className="shrink-0 text-violet-300" />
                            </motion.div>

                            <motion.div
                              initial={{ opacity: 0, y: 16 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              viewport={inView}
                              transition={{ duration: 0.5, delay: 1.2, ease: EASE }}
                              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-3"
                            >
                              <span className="flex items-center gap-1.5 text-[11px] text-violet-200/70">
                                <Clock size={12} className="text-amber-400" /> Expires in
                              </span>
                              <CountUpTimer className="font-mono text-sm font-bold text-white" />
                            </motion.div>

                            <div className="flex-1 space-y-2">
                              {INBOX.slice(0, 3).map((m, i) => (
                                <motion.div
                                  key={m.from}
                                  initial={{ opacity: 0, y: 18 }}
                                  whileInView={{ opacity: 1, y: 0 }}
                                  viewport={inView}
                                  transition={{ duration: 0.5, delay: 1.3 + i * 0.1, ease: EASE }}
                                  className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 p-2.5"
                                >
                                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-500/25 text-violet-300">
                                    <Mail size={13} />
                                  </span>
                                  <div className="min-w-0">
                                    <p className="text-[11px] font-semibold text-zinc-100">
                                      {m.from}
                                    </p>
                                    <p className="truncate text-[10px] text-zinc-400">{m.text}</p>
                                  </div>
                                </motion.div>
                              ))}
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
        <div className="sticky top-0 flex h-screen items-center">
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
                <Parallax speed={0.02} className="p-10 pb-0 md:p-16 md:pb-16">
                  <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={inView}
                    transition={{ duration: 0.6, delay: 0.15 }}
                    className="text-sm font-medium text-violet-200/80"
                  >
                    For your browser
                  </motion.p>
                  <h2 className="mt-4 text-4xl font-medium leading-tight tracking-tight text-white md:text-5xl">
                    <Lines lines={["Full power,", "zero installs"]} delay={0.3} />
                  </h2>
                  <p className="mt-5 max-w-md text-base leading-relaxed text-violet-100/70">
                    <Words
                      text="The web app runs in any browser — generate an address, watch messages stream in live, and read full HTML emails safely sandboxed. No extension, no account, nothing to clean up."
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
                    className="animate-glow-pulse group mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-violet-100"
                  >
                    Open Web App
                    <ArrowUpRight
                      size={16}
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </motion.a>
                </Parallax>

                {/* Browser mockup — bleeding off the right edge */}
                <Parallax speed={0.05} className="md:-mr-16">
                  <motion.div
                    initial={{ opacity: 0, y: 80, scale: 0.92 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={inView}
                    whileHover={{ y: -6 }}
                    transition={{ duration: 1, delay: 0.35, ease: EASE }}
                    className="relative mt-4 -mb-16 ml-10 overflow-hidden rounded-t-2xl border border-white/10 bg-[#100c18] shadow-[0_40px_120px_-20px_rgba(0,0,0,0.8)] md:ml-0"
                  >
                    <Reflection />
                    {/* Window chrome */}
                    <div className="flex items-center gap-3 border-b border-white/10 bg-white/5 px-4 py-3">
                      <span className="flex gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                        <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                        <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                      </span>
                      <span className="flex items-center gap-2 rounded-full bg-black/40 px-3 py-1 text-[11px] text-zinc-400">
                        <Globe size={11} className="text-violet-300" />
                        tmpmail.dev
                      </span>
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-semibold text-white">
                          Welcome back<span className="text-zinc-500"> — inbox live</span>
                        </h3>
                        <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-zinc-400">
                          <Search size={12} /> Search messages
                        </span>
                      </div>
                      <div className="mt-5 grid grid-cols-3 gap-3">
                        {[
                          <div key="a">
                            <p className="text-[11px] text-zinc-500">Active address</p>
                            <p className="mt-1 truncate font-mono text-xs text-zinc-100">
                              brave-falcon-42@…
                            </p>
                          </div>,
                          <div key="b">
                            <p className="text-[11px] text-zinc-500">Expires in</p>
                            <CountUpTimer className="mt-1 block font-mono text-lg font-bold text-white" />
                          </div>,
                          <div key="c">
                            <p className="text-[11px] text-zinc-500">Messages</p>
                            <p className="mt-1 text-lg font-bold text-white">
                              4{" "}
                              <span className="animate-pulse text-xs font-normal text-emerald-400">
                                2 unread
                              </span>
                            </p>
                          </div>,
                        ].map((node, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={inView}
                            transition={{ duration: 0.5, delay: 1.0 + i * 0.1, ease: EASE }}
                            className="rounded-2xl border border-white/10 bg-white/5 p-4"
                          >
                            {node}
                          </motion.div>
                        ))}
                      </div>
                      <div className="mt-3 space-y-2">
                        {INBOX.map((m, i) => (
                          <motion.div
                            key={m.from}
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={inView}
                            transition={{ duration: 0.5, delay: 1.3 + i * 0.1, ease: EASE }}
                            className={`flex items-center gap-3 rounded-2xl border p-3 ${
                              i < 2
                                ? "border-violet-400/30 bg-violet-500/10"
                                : "border-white/10 bg-white/5"
                            }`}
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/25 text-violet-300">
                              <Mail size={14} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-zinc-100">{m.from}</p>
                              <p className="truncate text-[11px] text-zinc-400">{m.text}</p>
                            </div>
                            <span className="text-[10px] text-zinc-500">{m.time}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </Parallax>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
