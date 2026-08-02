"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, EyeOff, Mail } from "lucide-react";
import { motion } from "framer-motion";
import IconBadge from "@/components/IconBadge";
import ScrollText from "@/components/ScrollText";
import WavyBackground from "@/components/WavyBackground";
import Stack from "@/components/Stack";

const EASE = [0.22, 1, 0.36, 1] as const;
const inView = { once: true, margin: "-10%" as const };

/** Linear ramp: 0 before `from`, 1 after `to`. */
const ramp = (p: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (p - from) / (to - from)));

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => t * t * (3 - 2 * t);

type Slot = { x: number; y: number; w: number; h: number };

const LETTERS_A = "Inbox".split("");
const LETTERS_B = "Vanish".split("");

// Intro choreography (ms after the section becomes visible).
const LINE1_DELAY = 0;
const LETTERS_DELAY = 450;
const LETTER_STAGGER = 70;
const LINE3_DELAY = 900;
const BADGE_DELAYS = [900, 1400, 1900];
// Last badge finishes opening ~700ms after its delay starts.
const INTRO_TOTAL = 2600;

/* ─── Mobile-only 3-Step Walkthrough Stack ───────────────────────────────── */
const STACK_CARDS = [
  (
    <div key="step-1" className="w-full h-full rounded-3xl border border-white/15 bg-gradient-to-b from-[#1c1233] to-[#0d0718] p-6 flex flex-col justify-between shadow-2xl select-none">
      <div>
        <div className="flex items-center justify-between mb-4">
          <span className="text-2xl font-bold text-violet-400 font-mono">01</span>
          <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-0.5 text-[10px] font-medium text-violet-300">
            Instant Creation
          </span>
        </div>
        <h3 className="text-xl font-bold text-white mb-2 font-[family-name:var(--font-space-grotesk)]">Generate in 1 Tap</h3>
        <p className="text-xs leading-relaxed text-zinc-400">
          Create an isolated, temporary address instantly. No password, no registration, and no personal data required.
        </p>
      </div>
      <div className="mt-4 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3">
        <div className="flex items-center justify-between text-[11px] font-mono text-violet-300">
          <span className="truncate">brave-falcon-42@tmpmail.dev</span>
          <span className="shrink-0 ml-2 rounded-full bg-violet-500/20 px-2 py-0.5 text-[9px] uppercase tracking-wider font-semibold text-violet-200">Active</span>
        </div>
      </div>
    </div>
  ),
  (
    <div key="step-2" className="w-full h-full rounded-3xl border border-white/15 bg-gradient-to-b from-[#1c1233] to-[#0d0718] p-6 flex flex-col justify-between shadow-2xl select-none">
      <div>
        <div className="flex items-center justify-between mb-4">
          <span className="text-2xl font-bold text-violet-400 font-mono">02</span>
          <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-0.5 text-[10px] font-medium text-violet-300">
            Real-time Mail
          </span>
        </div>
        <h3 className="text-xl font-bold text-white mb-2 font-[family-name:var(--font-space-grotesk)]">Receive OTPs & Mail</h3>
        <p className="text-xs leading-relaxed text-zinc-400">
          Use it on any service. Verification codes and incoming mail arrive instantly with real-time push alerts.
        </p>
      </div>
      <div className="mt-4 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white">GitHub Verification</span>
          <span className="text-[10px] text-zinc-400">just now</span>
        </div>
        <p className="mt-1 text-[11px] font-mono text-violet-300 font-bold">Your code is: 924-118</p>
      </div>
    </div>
  ),
  (
    <div key="step-3" className="w-full h-full rounded-3xl border border-white/15 bg-gradient-to-b from-[#1c1233] to-[#0d0718] p-6 flex flex-col justify-between shadow-2xl select-none">
      <div>
        <div className="flex items-center justify-between mb-4">
          <span className="text-2xl font-bold text-violet-400 font-mono">03</span>
          <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-0.5 text-[10px] font-medium text-violet-300">
            Zero Footprint
          </span>
        </div>
        <h3 className="text-xl font-bold text-white mb-2 font-[family-name:var(--font-space-grotesk)]">Vanishes in 60 Mins</h3>
        <p className="text-xs leading-relaxed text-zinc-400">
          When the timer hits zero, the address, all messages, and server logs dissolve forever. No trace remaining.
        </p>
      </div>
      <div className="mt-4 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3">
        <div className="flex items-center justify-between text-xs font-medium text-violet-300">
          <span>Auto-purge timer</span>
          <span className="font-mono font-bold">59:59 → 00:00</span>
        </div>
      </div>
    </div>
  )
];

/* ─── Mobile layout component ───────────────────────────────────────────── */
function MobileStatement() {
  const ref = useRef<HTMLDivElement | null>(null);

  return (
    <section id="statement" ref={ref} className="relative bg-black px-5 py-16">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-violet-600/15 to-transparent" />

      <motion.div
        initial={{ opacity: 0, y: 36, filter: "blur(10px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={inView}
        transition={{ duration: 0.8, ease: EASE }}
      >
        {/* Header */}
        <div className="relative mb-6 text-center">
          <span className="inline-block rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-violet-300">
            How Tmp Mail Works
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white font-[family-name:var(--font-space-grotesk)]">
            Three Steps. <span className="text-zinc-500 italic font-normal font-[family-name:var(--font-playfair)]">Zero Trace.</span>
          </h2>
        </div>

        {/* React Bits Stack Component Container */}
        <div className="mx-auto w-full max-w-[20rem] h-[17.5rem] relative my-6">
          <Stack
            cards={STACK_CARDS}
            randomRotation={true}
            sensitivity={150}
            sendToBackOnClick={true}
            autoplay={true}
            autoplayDelay={3500}
            pauseOnHover={true}
          />
        </div>
      </motion.div>
    </section>
  );
}

/* ─── Desktop layout (original) ─────────────────────────────────────────── */
function DesktopStatement() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const slotARef = useRef<HTMLSpanElement | null>(null);
  const slotBRef = useRef<HTMLSpanElement | null>(null);
  const wordARef = useRef<HTMLSpanElement | null>(null);
  const wordBRef = useRef<HTMLSpanElement | null>(null);
  const [p, setP] = useState(0);
  const [started, setStarted] = useState(false);
  const [slots, setSlots] = useState<{ a: Slot; b: Slot; wA: Slot; wB: Slot } | null>(null);

  useEffect(() => {
    const el = stickyRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStarted(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setStarted(true);
        else if (entry.boundingClientRect.top > 0) setStarted(false);
      },
      { threshold: 0.55 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const section = sectionRef.current;
    if (section) {
      window.scrollTo({
        top: section.getBoundingClientRect().top + window.scrollY,
        behavior: "smooth",
      });
    }

    const block = (e: Event) => e.preventDefault();
    const blockKeys = (e: KeyboardEvent) => {
      if ([" ", "ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(e.key)) {
        e.preventDefault();
      }
    };
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", blockKeys);

    const release = () => {
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", blockKeys);
    };
    const id = setTimeout(release, INTRO_TOTAL);
    return () => {
      clearTimeout(id);
      release();
    };
  }, [started]);

  useEffect(() => {
    let frame = 0;

    const toSlot = (r: DOMRect, host: DOMRect): Slot => ({
      x: r.left - host.left,
      y: r.top - host.top,
      w: r.width,
      h: r.height,
    });

    const measure = () => {
      const el = sectionRef.current;
      const host = stickyRef.current;
      if (!el || !host) return;
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      setP(Math.min(1, Math.max(0, -el.getBoundingClientRect().top / total)));

      const pillA = slotARef.current?.firstElementChild;
      const pillB = slotBRef.current;
      const wordA = wordARef.current;
      const wordB = wordBRef.current;
      if (pillA && pillB && wordA && wordB) {
        const hostRect = host.getBoundingClientRect();
        setSlots({
          a: toSlot(pillA.getBoundingClientRect(), hostRect),
          b: toSlot(pillB.getBoundingClientRect(), hostRect),
          wA: toSlot(wordA.getBoundingClientRect(), hostRect),
          wB: toSlot(wordB.getBoundingClientRect(), hostRect),
        });
      }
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

  const headlineOut = ramp(p, 0.08, 0.2);
  const phaseB = ramp(p, 0.18, 0.32);
  const textProgress = ramp(p, 0.3, 0.85);

  const t = easeInOut(ramp(p, 0.08, 0.32));
  const flying = t > 0.001 && slots !== null;
  const flightDone = t >= 0.999;

  const sceneOut = ramp(p, 0.82, 0.98);

  const lineStyle = (delay: number, hidden: string) => ({
    opacity: started ? 1 : 0,
    transform: started ? "none" : hidden,
    transitionDelay: started ? `${delay}ms` : "0ms",
  });

  return (
    <section id="statement" ref={sectionRef} className="relative h-[220vh] bg-black">
      <div
        ref={stickyRef}
        className="sticky top-0 h-dvh"
        style={{
          opacity: Math.max(0, 1 - sceneOut),
          filter: sceneOut > 0 ? `blur(${12 * sceneOut}px)` : "none",
        }}
      >
        <div className="pointer-events-none absolute -top-10 left-1/2 h-48 w-[70%] -translate-x-1/2 rounded-full bg-violet-600/15 blur-[6.875rem]" />

        <WavyBackground className="absolute -top-40 -right-40 h-[35rem] w-[35rem]" />
        <WavyBackground className="absolute -bottom-40 -left-40 h-[35rem] w-[35rem] rotate-180" />

        {/* Phase A */}
        <div
          className="relative z-[1] flex h-full flex-col justify-center px-10"
          style={{
            opacity: 1 - headlineOut,
            transform: `translateY(${headlineOut * -60}px)`,
            pointerEvents: headlineOut > 0.5 ? "none" : "auto",
          }}
        >
          <div className="mx-auto flex w-full max-w-5xl flex-col items-start gap-6 text-[clamp(2.25rem,7.5vw,5.25rem)] font-medium leading-[1.05] tracking-tight text-white [text-shadow:0_0_28px_rgba(196,181,253,0.28)]">
            <div
              style={lineStyle(LINE1_DELAY, "translateX(-80px)")}
              className="ml-[6%] flex items-center gap-4 transition-all duration-700 ease-out"
            >
              <span>Own</span>
              <IconBadge open={started} delay={BADGE_DELAYS[0]}>
                <Mail size="1.25rem" />
              </IconBadge>
              <span>Your</span>
            </div>

            <div className="ml-[28%] flex items-center gap-4">
              <span aria-label="Inbox">
                {LETTERS_A.map((ch, i) => (
                  <span
                    key={i}
                    aria-hidden
                    className="transition-opacity duration-300"
                    style={{
                      opacity: started ? 1 : 0,
                      transitionDelay: started
                        ? `${LETTERS_DELAY + i * LETTER_STAGGER}ms`
                        : "0ms",
                    }}
                  >
                    {ch}
                  </span>
                ))}
              </span>
              <IconBadge open={started} delay={BADGE_DELAYS[1]}>
                <Clock size="1.25rem" />
              </IconBadge>
              <span
                aria-label="Vanish"
                className="font-normal italic text-zinc-500 font-[family-name:var(--font-playfair)]"
              >
                {LETTERS_B.map((ch, i) => (
                  <span
                    key={i}
                    aria-hidden
                    className="transition-opacity duration-300"
                    style={{
                      opacity: started ? 1 : 0,
                      transitionDelay: started
                        ? `${LETTERS_DELAY + (LETTERS_A.length + i) * LETTER_STAGGER}ms`
                        : "0ms",
                    }}
                  >
                    {ch}
                  </span>
                ))}
              </span>
            </div>

            <div
              style={lineStyle(LINE3_DELAY, "translateY(70px)")}
              className="ml-[12%] flex items-center gap-4 transition-all duration-700 ease-out"
            >
              <span>Every</span>
              <span ref={slotARef} className="inline-flex" style={{ opacity: flying ? 0 : 1 }}>
                <IconBadge open={started} delay={BADGE_DELAYS[2]}>
                  <EyeOff size="1.25rem" />
                </IconBadge>
              </span>
              <span ref={wordARef} style={{ opacity: flying ? 0 : 1 }}>
                Trace
              </span>
            </div>
          </div>
        </div>

        {/* Phase B */}
        <div
          className="absolute inset-0 z-[2]"
          style={{
            opacity: phaseB,
            pointerEvents: phaseB > 0.5 ? "auto" : "none",
          }}
        >
          <div className="mx-auto flex h-full max-w-6xl flex-col justify-between px-10 pb-28 pt-40">
            <ScrollText
              progress={textProgress}
              text="Your inbox doesn't need to remember you — Tmp Mail makes sure it can't. One click creates a private address, every message lands in real time, and when the hour is up the address, the messages and every trace of you are gone. No account ever existed. Nothing left to leak, sell or subpoena."
              className="max-w-3xl text-3xl font-medium leading-relaxed"
            />
            <div className="flex items-center gap-7 self-end">
              <span ref={slotBRef} className="inline-flex h-28 w-28" />
              <span
                ref={wordBRef}
                className="text-8xl font-medium leading-none tracking-tight text-white"
                style={{ opacity: flying && !flightDone ? 0 : 1 }}
              >
                Trace
              </span>
            </div>
          </div>
        </div>

        {/* Flying "Trace" word */}
        {flying && !flightDone && slots && (
          <div
            className="pointer-events-none absolute z-[3] origin-top-left"
            style={{
              left: lerp(slots.wA.x, slots.wB.x, t),
              top: lerp(slots.wA.y, slots.wB.y, t),
              transform: `scale(${lerp(slots.wA.h / Math.max(1, slots.wB.h), 1, t)})`,
            }}
          >
            <span className="block text-8xl font-medium leading-none tracking-tight text-white">
              Trace
            </span>
          </div>
        )}

        {/* Flying badge */}
        {flying && slots && (
          <div
            className="pointer-events-none absolute z-[3]"
            style={{
              left: lerp(slots.a.x, slots.b.x, t),
              top: lerp(slots.a.y, slots.b.y, t),
              width: lerp(slots.a.w, slots.b.w, t),
              height: lerp(slots.a.h, slots.b.h, t),
            }}
          >
            <span
              className="relative flex h-full w-full items-center justify-center border border-violet-400/40 bg-white/5 shadow-[0_0_30px_-6px_rgba(167,139,250,0.65)]"
              style={{ borderRadius: `${lerp(1, 1.75, t)}rem` }}
            >
              <span
                className="absolute inset-0 bg-violet-500/10 blur-md"
                style={{ borderRadius: "inherit" }}
              />
              <EyeOff
                className="relative text-violet-200"
                style={{
                  width: `${lerp(1.25, 2.125, t)}rem`,
                  height: `${lerp(1.25, 2.125, t)}rem`,
                }}
              />
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

/* ─── Root export — uses CSS media queries to avoid hydration flash ──────── */
export default function Statement() {
  return (
    <>
      {/* Mobile layout — visible only on small screens (max-md) */}
      <div className="md:hidden">
        <MobileStatement />
      </div>
      {/* Desktop layout — visible only on medium+ screens */}
      <div className="hidden md:block">
        <DesktopStatement />
      </div>
    </>
  );
}
